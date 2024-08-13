const assert = require('assert');
const _ = require('lodash');

const websocket = require('../domain/websocket');

exports.__metadata = {
	name: 'websocket.connect',
	triggers: {
		effect: {}
	}
}

/**
 * Establishes a new WEBSOCKET session when connection is initiated
 * 
 * WIP: use $txn
 * 
 * @param {*} event 
 */
exports.effect = async function(event) {
	assert(event, 'event is required');

	const { deps } = event;
	const { logger, store } = await deps.resolve('logger', 'store');

	const connectionId = _.get(event, 'params.connectionId');
	assert(connectionId, 'connectionId is required');

	logger.info(`websocket connection (id=${connectionId}) established`);

	const existing$ = await store.lookup({ id: connectionId, type: "WEB#WEBSOCKET" });
	
	if (existing$) {
		logger.warn(`websocket session (connectionId=${connectionId}) already exists`);

		return existing$;
	}

	/**
	 * WIP: persist the CONNECT event here
	 */

	/**
	 * WIP: whats the parentId here?
	 * 	- this will probably go away when key changes to type/id
	 */

	const ws_ = websocket.materialize({
		id: connectionId,
		activeTs: Date.now(),
		authorized: false,
		context: _.get(event, 'params.context')
	});

	await store.save(ws_);

	return ws_;
}
