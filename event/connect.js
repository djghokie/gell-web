const assert = require('assert');

const websocket = require('../domain/websocket');

/**
 * WIP: this would be the event handler from gell-http
 * 	- not lambda specific
 * 	- probably called something else
 * 		- "initiate" or "connect" or "authorize", "link", "establish"
 * 		- not a user action
 * 	- adapted from EI authorize
 * 		- this didn't create the ws session until it is authorized
 * 		- userId part of session table key
 * 			- this has changed with new session table implementations
 * 
 * @param {*} event 
 */
exports.initiate = async function(event) {
	assert(event, 'event is required');

	const { connectionId, deps } = event;

	const { logger, store, $sessionAuthority } = await deps.resolve('logger', 'store');

	logger.info(`websocket connection (id=${connectionId}) established`);

	const existing$ = await store.lookup({ id: connectionId, realm: "WEB", type: "WEBSOCKET" });

	if (existing$) {
	} else {
		const ws_ = websocket.materialize({
			id: connectionId,
			authorized: false
		});

		return store.save(ws_);
	}
}
