const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');
const drain = require('gell/stream/drain');

const activate = require('gell-session/event/activate');

const websocket = require('../domain/websocket');

exports.__metadata = {
	triggers: {
		effect: {
			params: {
				connectionId: 'string',
			},
			context: {
				browser_: 'state'
			},
			transaction: 'JOIN'
		}
	}
}

/**
 * Implements the "keep existing" strategy for dealing with multiple concurrent sessions
 */
async function concurrentStrategy_keepExisting(new_, $existing, deps) {
	assert(new_, 'new_ WEBSOCKET session required');
	assert($existing, '$existing session stream required');
	assert(deps, 'deps is required');

	const { logger } = await deps.resolve('logger');

	const existing$ = (await $existing.next()).value;
	if (existing$) {
		logger.warn(`existing websocket session exists (userId=${existing$.userId}); multiple browser windows?`);

		new_.set("authorized", false);
	}
	else new_.set("authorized", true);
}

async function* revoke(deps) {
	async function doRevoke(ws$) {
		const { store } = await deps.resolve('store');

		const _ws = websocket.materialize(ws$);
		_ws.set('authorized', false);

		const updates = new State();
		updates.set('id', ws$.id, 'key');
		updates.set('type', ws$.type, 'key');
		updates.set('authorized', false, 'put');

		await store.update(updates);

		/*
		// NOTE: can't use $broadcaster here as it sends out to active websocket connection
		let message = { runtime: 'ws', state: _ws.snapshot(ws$.userId) };
		let params = { ConnectionId: _ws.id, Data: JSON.stringify(message) };
		return apiGateway.send(new PostToConnectionCommand(params))
			.catch(e => {
				logger.error(`couldnt broadcast to user (id=${ws$.userId})`);
				logger.error(e.stack);
			})
			;
		return $messageSender.next({ });
		*/
	}

	let item = yield;

	while (true) {
		item = yield doRevoke(item);
	}
}

async function concurrentStrategy_revokeActive(new_, $existing, deps) {
	await drain($existing, revoke(deps));

	new_.set("authorized", true);
}

/**
 * WIP: other attributes to set
 * 	- activeTs?
 * 		- call activate?
 * 	- user
 */
async function doAuthorize(websocket_, browser_, $txn, deps) {
	const { userId } = browser_.snapshotPartial(['userId']);
	assert(userId, `browser session not associated with user`);

	websocket_.set('userId', userId);
	websocket_.set('status', 'AUTHORIZED');
	websocket_.set('updatedTs', Date.now());
	websocket_.remove('ttl');

	await activate.effect({
		context: {
			session_: websocket_
		},
		deps
	});

	// $txn.next({ name: 'websocket.authorize' });
	$txn.next({ operation: 'put', item: websocket_ });
}

/**
 * Authorizes a websocket connection, associating a user with an existing WEBSOCKET session
 * 
 * WIP: JWT token no longer passed to this event
 * 	- previous implementations decoded the token as the browser session
 * 	- we need additional information about the user that is not currently encoded
 * 	- BROWSER session state should be passed in instead
 * 	- caller can create BROWSER session as needed
 * 	- this may change back in future implementations
 * 
 * @param {*} event 
 * @returns 
 */
exports.effect = async function(event) {
	const { params={}, deps, context={} } = event;

	const { logger, store } = deps.resolve('logger', 'store');

	const { connectionId: id } = params;

	logger.info(`authorizing connection (id='${id}')`);

	const existing$ = await store.lookup({ type: 'WEB#WEBSOCKET', id });
	assert(existing$, `no existing websocket session (connectionId=${id})`);

	const websocket_ = websocket.materialize(existing$);

	const { browser_, $txn } = context;

	await doAuthorize(websocket_, browser_, $txn, deps);

	return websocket_;
}

/**
 * Explicitly authorizes a WEBSOCKET connection
 * 
 * CONCURRENCY:
 * 	- by default, multiple active, authorized WEBSOCKET sessions is supported
 * 	- if "concurrentStrategy" parameter is set, this action will attempt to maintain correct number
 * 		of active sessions
 * 	- REVOKE
 * 		- revoke (make unauthorized) existing connections
 * 	- KEEP_EXISTING
 * 		- reject authorization of the target WEBSOCKET session
 * 	- if "concurrentStrategy" is set, caller must supply context parameter "$existing"
 * 		- this must be a stream of existing WEBSOCKET sessions with the following characteristics
 * 			- authorized
 * 			- active
 * 
 * WIP: use transaction
 * 
 * WIP: is this ever really an action or always an effect?
 * 
 * @param {*} event 
 * @returns 
 */
exports.action = async function(event) {
	const { params={}, deps, context } = event;

	const { logger, store } = deps.resolve('logger', 'store');

	const { connectionId: id, session } = context;
	assert(id, 'connectionId is required');
	assert(session, 'session is required');

	logger.info(`authorizing connection (id='${id}')`);

	// WIP: not sure why isNew is being checked here
	const { userId, isNew } = session.snapshotPartial(['userId', 'isNew'], 'server');
	if (userId && !isNew) {
		const existing$ = await store.lookup({ type: 'WEB#WEBSOCKET', id });
		assert(existing$, `no existing websocket session (connectionId=${id})`);
	
		const websocket_ = websocket.materialize(existing$);
		websocket_.set('userId', userId);
		websocket_.set('context', params.context);
		websocket_.set('updatedTs', Date.now());

		const { concurrentStrategy } = params;

		if (concurrentStrategy) {
			const $existing = _.get(event, 'context.$existing');
			assert($existing, 'must provide stream of existing WEBSOCKET sessions');

			if (concurrentStrategy === 'REVOKE')
				await concurrentStrategy_revokeActive(websocket_, $existing, deps);
			else if (concurrentStrategy === 'KEEP_EXISTING')
				await concurrentStrategy_keepExisting(websocket_, $existing, deps)
			else throw new Error(`concurrent strategy (name=${concurrentStrategy}) not supported`);
		}
		else websocket_.set('authorized', true);

		// WIP: this should be an update
		await store.save(websocket_);

		return websocket_;
	}

	// WIP: how are errors sent to the client?
	throw new Error('authorization failed; session is anonymous');
}
