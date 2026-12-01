const assert = require('assert');
const _ = require('lodash');

const lookup = require('gell-session/snapshot/lookup');
const update = require('gell-session/event/update');

const user = require('../../domain/user');

exports.__metadata = {
	name: 'user.update',
	description: 'updates a single USER attribute',
	triggers: {
		action: {
			params: {
				id: 'uuid',
				attribute: 'string',
				value: 'any'
			},
			transaction: 'JOIN'
		}
	}
}

async function doUpdate(id, attribute, value, $txn, deps) {
	const user_ = await lookup.effect({
		params: {
			key: {
				type: user.TYPE,
				id
			},
			failIfNotFound: true,
			materialize: true
		},
		context: {
			materialize: user.materialize
		},
		deps
	});

	return update.effect({
		params: {
			attribute,
			value
		},
		context: {
			session_: user_,
			$txn
		},
		deps
	});
}

exports.action = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="user.update")');

	const { id, attribute, value } = params;

	return doUpdate(id, attribute, value, context.$txn, deps);
}
