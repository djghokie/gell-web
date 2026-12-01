const assert = require('assert');
const _ = require('lodash');

const websocket = require('../domain/websocket');

const TTL_MS = 5 * 60 * 1000;

exports.__metadata = {
	name: 'websocket.connect',
	description: 'initiates a WEBSOCKET session when a connection is established',
	triggers: {
		effect: {
			params: {
				connectionId: 'string'
			},
			transaction: 'JOIN'
		}
	}
}

async function doConnect(connectionId, wsContext, $txn, deps) {
	const { logger, store } = deps.resolve('logger', 'store');

	assert(connectionId, 'connectionId is required');

	logger.info(`websocket connection (id=${connectionId}) established`);

	const existing$ = await store.lookup({ type: websocket.TYPE, id: connectionId });
	if (existing$) {
		logger.warn(`websocket session (connectionId=${connectionId}) already exists`);

		return existing$;
	}

	const websocket_ = websocket.materialize({
		id: connectionId,
		status: 'CONNECTED',
		context: wsContext
	});

	websocket_.set('ttl', Math.round((websocket_.snapshotAttribute('initiatedTs') + TTL_MS) / 1000));

	$txn.next({ operation: 'put', item: websocket_ });

	return websocket_;
}

exports.effect = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="websocket.connect")');

	const { connectionId } = params;

	return doConnect(connectionId, params.context, context.$txn, deps);
}
