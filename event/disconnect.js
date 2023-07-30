const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

const websocket = require('../domain/websocket');

async function endEffect(event) {
	const { deps, session_, updates_ = new State() } = event;

	assert(session_, 'session_ is required');

	const { sessionStore } = await deps.resolve('sessionStore');

	const endedTs = session_.get('endedTs') || Date.now();

	session_.set('endedTs', endedTs);

	updates_.set('id', session_.get('id'), 'key');
	updates_.set('type', session_.get('type'), 'key');
	updates_.set('updatedTs', endedTs, 'put');
	updates_.set('endedTs', endedTs, 'put');
	updates_.set('activeTs', true, 'delete');
	updates_.set('ttl', session_.get('ttl'), 'put');

	await sessionStore.update(updates_);

	return updates_;
}

/**
 * Establishes a new WEBSOCKET session when connection is initiated
 * 
 * @param {*} event 
 */
exports.effect = async function(event) {
	assert(event, 'event is required');

	const { deps } = event;
	const { logger, store } = await deps.resolve('logger', 'store');

	const connectionId = _.get(event, 'context.connectionId');
	assert(connectionId, 'connectionId is required');

	logger.info(`websocket connection (id=${connectionId}) ended`);

	const ws$ = await store.lookup({ id: connectionId, type: "WEB#WEBSOCKET" });

	assert(ws$, `connection (id=${connectionId}) not found`);

	const ws_ = websocket.materialize(ws$);
	ws_.set('ttl', _.get(event, 'params.ttl'));

	await endEffect({
		deps,
		session_: ws_
	});
	
	return ws_;
}
