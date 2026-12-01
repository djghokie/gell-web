const assert = require('assert');
const _ = require('lodash');

const end = require('gell-session/event/end');

const websocket = require('../domain/websocket');

exports.__metadata = {
	name: 'websocket.disconnect',
	description: 'ends a WEBSOCKET session when a connection is terminated',
	triggers: {
		effect: {
			params: {
				connectionId: 'string',
				ttl: {
					type: 'integer',
					optional: true
				}
			},
			transaction: 'JOIN'
		}
	}
}

async function doDisconnect(connectionId, ttl, $txn, deps) {
	const { logger, store } = deps.resolve('logger', 'store');

	logger.info(`websocket connection (id=${connectionId}) ended`);

	const websocket$ = await store.lookup({ type: websocket.TYPE, id: connectionId });
	assert(websocket$, `connection (id=${connectionId}) not found`);

	return end.effect({
		params: {
			ttl
		},
		context: {
			session_: websocket.materialize(websocket$),
			$txn
		},
		deps
	});
}

exports.effect = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="websocket.disconnect")');

	const { connectionId, ttl } = params;

	return doDisconnect(connectionId, ttl, context.$txn, deps);
}
