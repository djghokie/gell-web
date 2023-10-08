/**
 * Authorizes a websocket connection, associating a user with an existing WEBSOCKET session
 * 
 * WIP: deal with concurrent active WEBSOCKET sessions
 * 	- tried a variety of solutions here
 * 	- "end active"
 * 		- just end the existing active sessions
 * 		- broadcasting logic should only send messages to active sessions
 * 		- this doesn't notify the end user in situations where they have opended multiple browsers
 * 	- "keep existing"
 * 		- don't authorize the new session
 * 		- browser can display message saying new connection is concurrent
 * 		- issues tho with disconnects not happening for some reason
 * 	- "revoke active"
 * 		- similar to "end active"
 * 		- broadcast message indicating existing session no longer authorized
 */

const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

const end = require('gell-session/work/end');
const drain = require('gell-aws-dynamodb/stream/drain');

const websocket = require('../domain/websocket');

// const { PostToConnectionCommand } = require("@aws-sdk/client-apigatewaymanagementapi");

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
		// const { logger, $messageSender } = await deps.resolve('logger', '$messageSender');

		const _ws = websocket.materialize(ws$);
		_ws.set('authorized', false);

		const updates = new State();
		updates.set('authorized', false, 'put');

		await end(_ws, deps, updates);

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
	// const { logger, sessionStore, apiGateway } = await deps.resolve('logger', 'sessionStore', 'apiGateway');
	const { logger, sessionStore } = await deps.resolve('logger', 'sessionStore');

	await drain($existing, revoke(deps));

	new_.set("authorized", true);

	return sessionStore.save(new_);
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
 * @param {*} event 
 * @returns 
 */
exports.action = async function(event) {
	assert(event);
	const { params={}, deps, context } = event;

	const { logger } = await deps.resolve('logger');

	const { connectionId: id } = context;

	logger.info(`authorizing connection (id='${id}')`);

	const { sessionStore, $sessionAuthority } = await deps.resolve('sessionStore', '$sessionAuthority');

	const { token } = params;
	assert(token, 'token is required');

	/**
	 * NOTE: $sessionAuthority will create a new session in the event the token is expired or invalid
	 * 	- this also means that there will be no userId associated with the token
	 */
	const auth = $sessionAuthority.next({ token }).value;
	const { userId, primaryRole, isNew } = auth.snapshotPartial(['userId', 'primaryRole', 'isNew'], 'server');

	if (userId && !isNew) {
		const existing$ = await sessionStore.lookup({ type: 'WEB#WEBSOCKET', id });
		assert(existing$, `no existing websocket session (connectionId=${id})`);
	
		const websocket_ = websocket.materialize(existing$);
		websocket_.set('userId', userId);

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
		await sessionStore.save(websocket_);

		return websocket_;
	}

	// WIP: how are errors sent to the client?
	throw new Error('authorization failed; session is anonymous');
}
