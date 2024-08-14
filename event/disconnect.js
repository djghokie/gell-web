const assert = require('assert');
const _ = require('lodash');

const end = require('gell-session/event/end');

const websocket = require('../domain/websocket');

exports.__metadata = {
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
 * Ends an existing WEBSOCKET session when connection is terminated
 * 
 * WIP: gell-session 1.9
 * 	- use expire event
 * 
 * @param {*} event 
 */
exports.effect = async function(event) {
	const { params={}, context={}, deps } = event;
	
	const { connectionId } = params;

	const { logger, store } = deps.resolve('logger', 'store');

	logger.info(`websocket connection (id=${connectionId}) ended`);

	const ws$ = await store.lookup({ id: connectionId, type: "WEB#WEBSOCKET" });
	assert(ws$, `connection (id=${connectionId}) not found`);

	const ws_ = websocket.materialize(ws$);
	ws_.set('ttl', _.get(event, 'params.ttl'));

	await end.effect({
		context: {
			session_: ws_,
			$txn: context.$txn
		},
		deps
	});

	return ws_;
}
