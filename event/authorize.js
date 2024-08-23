const assert = require('assert');
const _ = require('lodash');

const { array: arraySink } = require('gell/stream/sink');
const stream = require('gell/stream/stream');

const activate = require('gell-session/event/activate');

const websocket = require('../domain/websocket');
const revoke = require('../event/revoke');

exports.__metadata = {
	triggers: {
		effect: {
			params: {
				connectionId: 'string',
				// concurrentStrategy: {
				// 	type: 'string',
				// 	optional: true
				// }
			},
			context: {
				browser_: 'state',
			},
			transaction: 'JOIN'
		},
		action: {
			params: {
				// concurrentStrategy: {
				// 	type: 'string',
				// 	optional: true
				// }
			},
			context: {
				websocket_: 'state',
				browser_: 'state',
			},
			transaction: 'JOIN'
		}
	}
}

/**
 * Implements the "keep existing" strategy for dealing with multiple concurrent sessions
 */
async function concurrentStrategy_keepExisting(new_, $existing, $txn, deps) {
	const { logger } = deps.resolve('logger');

	const existing$ = (await $existing.next()).value;
	if (existing$) {
		logger.warn(`existing websocket session exists (userId=${existing$.userId}); multiple browser windows?`);

		await revoke.effect({
			context: {
				websocket_: new_,
				$txn
			},
			deps
		});

		return false;
	}
	
	return true;
}

async function concurrentStrategy_revokeActive($existing, $txn, deps) {
	return stream($existing).map(ws$ => {
		return revoke.effect({
			context: {
				websocket_: websocket.materialize(ws$),
				$txn
			},
			deps
		});
	})
	.sink(arraySink())
	;
}

/**
 * NOTE: previous implementations checked to see if the browser session is "new" before authorizing
 * 	- this is to support unauthorized websocket connections (i.e. on public pages)
 * 	- callers should make this check
 * 	- or you could argue that the browser shouldn't send the authorize message until the user logs in
 * 
 * @param {*} websocket_ 
 * @param {*} browser_ 
 * @param {*} concurrentStrategy 
 * @param {*} $txn 
 * @param {*} deps 
 */
async function doAuthorize(websocket_, browser_, concurrentStrategy, $txn, deps) {
	const { userId, user } = browser_.snapshotPartial(['userId', 'user']);
	assert(userId, `browser session not associated with user`);

	const { logger, store } = deps.resolve('logger', 'store');

	let shouldAuthorize = true;
	if (concurrentStrategy) {
		logger.info(`applying websocket concurency strategy (name=${concurrentStrategy})`);

		const $existing = store.query('sessions.active.user', { type: websocket.TYPE, userId });
	
		if (concurrentStrategy === 'REVOKE')
			await concurrentStrategy_revokeActive($existing, $txn, deps);
		else if (concurrentStrategy === 'KEEP_EXISTING') {
			shouldAuthorize = await concurrentStrategy_keepExisting(websocket_, $existing, $txn, deps);
		}
		else throw new Error(`concurrent strategy (name=${concurrentStrategy}) not supported`);
	}

	if (shouldAuthorize) {
		websocket_.set('userId', userId);
		websocket_.set('user', user);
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

	const { connectionId: id, concurrentStrategy } = params;

	logger.info(`authorizing connection (id='${id}')`);

	const existing$ = await store.lookup({ type: 'WEB#WEBSOCKET', id });
	assert(existing$, `no existing websocket session (connectionId=${id})`);

	const websocket_ = websocket.materialize(existing$);
	websocket_.set('context', params.context);

	const { browser_, $txn } = context;

	await doAuthorize(websocket_, browser_, concurrentStrategy, $txn, deps);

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
 * WIP: is this ever really an action or always an effect?
 * 
 * @param {*} event 
 * @returns 
 */
exports.action = async function(event) {
	const { params={}, context={}, deps, } = event;

	const { logger, store } = deps.resolve('logger', 'store');

	const { connectionId: id, browser_, $txn } = context;
	assert(id, 'connectionId is required');
	assert(browser_, 'browser_ is required');

	logger.info(`authorizing connection (id='${id}')`);

	const existing$ = await store.lookup({ type: 'WEB#WEBSOCKET', id });
	assert(existing$, `no existing websocket session (connectionId=${id})`);

	const websocket_ = websocket.materialize(existing$);
	websocket_.set('context', params.context);

	await doAuthorize(websocket_, browser_, params.concurrentStrategy, $txn, deps);

	return websocket_;
}
