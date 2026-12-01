const assert = require('assert');
const _ = require('lodash');

const lookup = require('gell-session/snapshot/lookup');

const websocket = require('../domain/websocket');

exports.__metadata = {
	name: 'websocket.revoke',
	description: 'revokes authorization of a WEBSOCKET session',
	triggers: {
		effect: {
			context: {
				websocket_: 'state'
			},
			transaction: 'JOIN'
		},
		action: {
			params: {
				websocketId: 'uuid'
			},
			transaction: 'JOIN'
		}
	}
}

async function doRevoke(websocket_, $txn) {
	if (websocket_.snapshotAttribute('endedTs')) return websocket_;

	websocket_.remove('activeTs');
	websocket_.set('status', 'REVOKED');
	websocket_.set('updatedTs', Date.now());

	$txn.next({ operation: 'put', item: websocket_ });

	return websocket_;
}

exports.effect = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="websocket.revoke")');

	const { websocket_, $txn } = context;
	assert(websocket_, 'websocket_ is required');

	return doRevoke(websocket_, $txn);
}

exports.action = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="websocket.revoke")');

	const { websocketId: id } = params;

	const websocket_ = await lookup.effect({
		params: {
			key: {
				type: websocket.TYPE,
				id
			},
			failIfNotFound: true,
			materialize: true
		},
		context: {
			materialize: websocket.materialize
		},
		deps
	});

	return doRevoke(websocket_, context.$txn);
}
