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
const when = require('when');

const { State } = require('gell');

const end = require('gell-session/work/end');

const connect = require('./connect');
const websocket = require('../domain/websocket');

// const { PostToConnectionCommand } = require("@aws-sdk/client-apigatewaymanagementapi");

async function endWebsocketSessions(userId, deps) {
	assert(userId);

	let { logger, sessionStore } = await deps.resolve('sessionStore', 'logger');
	
	let sessions = await sessionStore.active({ userId, type: 'WEB#WEBSOCKET' });

	logger.info(`ending existing websocket sessions (count=${sessions.length}; userId=${userId})`);

	return when.map(sessions, s => end(websocket.materialize(s), deps));
}

/**
 * WIP: implements the "keep existing" strategy for dealing with multiple concurrent sessions
 * 	- don't authorize new session
 * 	- this would be need to be re-implemented
 * 
 * @param {*} _new 
 * @param {*} existingSessions$ 
 */
async function concurrentStrategy_keepExisting(_new, deps) {
	assert(userId);

	const [existing$] = await sessionStore.active({ userId, type: 'WEB#WEBSOCKET' });
	if (existing$) {
		fnContext.logger.warn(`existing websocket session exists (userId=${userId}); multiple browser windows?`);

		websocket_.set("authorized", false);
	} else {
		websocket_.set("authorized", true);

		await sessionStore.save(websocket_);
	}
}

async function concurrentStrategy_revokeActive(_new, deps) {
	const { logger, sessionStore, apiGateway } = await deps.resolve('logger', 'sessionStore', 'apiGateway');

	const { userId } = _new;

	const existing$ = await sessionStore.active({ userId, type: 'WEB#WEBSOCKET' });
	if (existing$.length > 0) {
		logger.warn(`existing websocket session exists (userId=${userId}); multiple browser windows?`);

		await when.map(existing$, async session$ => {
			let _ws = websocket.materialize(session$);

			let updates = new State();
			updates.set('authorized', false, 'put');

			await end(_ws, deps, updates);

			_ws.set('authorized', false);

			/**
			 * NOTE: can't use $broadcaster here as it sends out to active websocket connection
			 */
			let message = { runtime: 'ws', state: _ws.snapshot(userId) };
			let params = { ConnectionId: _ws.id, Data: JSON.stringify(message) };
			return apiGateway.send(new PostToConnectionCommand(params))
				.catch(e => {
					logger.error(`couldnt broadcast to user (id=${userId})`);
					logger.error(e.stack);
				})
				;
		})
	}

	_new.set("authorized", true);

	return sessionStore.save(_new);
}

/**
 * WIP: should probably follow event approach
 * 		- is this action handler?
 * 
 * @param {*} invContext 
 * @returns 
 */
async function authorize(event) {
	const { source, deps, context } = event;

	assert(source);
	assert(deps);

	const { logger } = await deps.resolve('logger');

	const { connectionId: id } = context;

	logger.info(`authorizing connection (id='${id}')`);

	const { sessionStore, $sessionAuthority } = await deps.resolve('sessionStore', '$sessionAuthority');

	const { token } = source;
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
	
		// TODO: migrate
		// await concurrentStrategy_revokeActive(websocket_, deps);
		// await concurrentStrategy_keepExisting(websocket_, deps);

		// TODO: this is done in the concurrent strategy
		websocket_.set('userId', userId);
		websocket_.set('authorized', true);

		await sessionStore.save(websocket_);

		return websocket_;
	}

	// WIP: how are errors sent to the client?
	throw new Error('authorization failed; session is anonymous');
}

exports.action = async function(event) {
	assert(event);

	return authorize(event);
}