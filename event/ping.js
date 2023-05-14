const assert = require('assert');

const { State } = require('gell');

const websocket = require('../domain/websocket');

exports.action = async function(event) {
	assert(event, 'event is required');

	const { connectionId, deps } = event;

	const { logger, store, $sessionAuthority } = await deps.resolve('logger', 'store');

	logger.info(`websocket connection (id=${connectionId}) pinging`);

	/**
	 * WIP: event should have attributes for session
	 * 	- and possibly user
	 */

	// const ws$ = await store.lookup({ id: connectionId, realm: "WEB", type: "WEBSOCKET" });

	/**
	 * WIP: this is temporary
	 */

	let state_ = new State();
	state_.set('serverTime', Date.now());
	state_.set('session', websocket.materialize({ id: connectionId }));

	return state_;
}
