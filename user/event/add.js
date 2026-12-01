const assert = require('assert');
const _ = require('lodash');

const activate = require('gell-session/event/activate');

const user = require('../../domain/user');

exports.__metadata = {
	name: 'user.add',
	description: 'adds an active USER',
	triggers: {
		action: {
			transaction: 'JOIN'
		}
	}
}

async function doAdd($txn, deps) {
	const user_ = user.materialize();

	await activate.effect({
		context: {
			session_: user_
		},
		deps
	});

	$txn.next({ operation: 'put', item: user_ });

	return user_;
}

exports.action = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="user.add")');

	return doAdd(context.$txn, deps);
}
