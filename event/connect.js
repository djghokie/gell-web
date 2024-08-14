const assert = require('assert');
const _ = require('lodash');

const websocket = require('../domain/websocket');

const TTL_MS = 5 * 60 * 1000;  // 5 minutes

exports.__metadata = {
	name: 'websocket.connect',
	triggers: {
		effect: {
			params: {
				connectionId: 'string'
			},
			transaction: 'JOIN'
		}
	}
}

/**
 * WIP: when available, use gell-sessio/event/expire
 * 
 * @param {*} session_ 
 * @param {*} ms 
 * @param {*} ts 
 */
async function doDelete(session_, ms, ts=Date.now()) {
	session_.set('ttl', Math.round((ts + ms) / 1000));
}

/**
 * Establishes a new WEBSOCKET session when connection is initiated
 * 
 * @param {*} event 
 */
exports.effect = async function(event) {
	const { context={}, deps } = event;
	const { logger, store } = deps.resolve('logger', 'store');

	const connectionId = _.get(event, 'params.connectionId');
	assert(connectionId, 'connectionId is required');

	logger.info(`websocket connection (id=${connectionId}) established`);

	const existing$ = await store.lookup({ id: connectionId, type: "WEB#WEBSOCKET" });
	if (existing$) {
		logger.warn(`websocket session (connectionId=${connectionId}) already exists`);

		return existing$;
	}

	// WIP: persist the CONNECT event here

	const ws_ = websocket.materialize({
		id: connectionId,
		// activeTs: Date.now(),
		status: 'CONNECTED',
		context: _.get(event, 'params.context')
	});

	await doDelete(ws_, TTL_MS, ws_.get('initiatedTs'));

	const { $txn } = context;

	$txn.next({ operation: 'put', item: ws_ });

	return ws_;
}
