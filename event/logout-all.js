const assert = require('assert');
const _ = require('lodash');

const end = require('gell-session/event/end');

const login = require('../domain/login');

exports.__metadata = {
	name: 'logout.all',
	description: 'ends all active LOGIN sessions of a user',
	triggers: {
		effect: {
			params: {
				userId: 'string'
			},
			transaction: 'JOIN'
		}
	}
}

async function doLogoutAll(userId, $txn, deps) {
	const { logger, store } = deps.resolve('logger', 'store');

	assert(userId, 'userId is required');

	const active$ = await store.drain('sessions.active.user', { type: login.TYPE, userId });

	logger.info(`ending active LOGIN sessions (userId=${userId}; count=${active$.length})`);

	const ended_ = [];
	for (const login$ of active$) {
		ended_.push(await end.effect({
			context: {
				session_: login.materialize(login$),
				$txn
			},
			deps
		}));
	}

	return ended_;
}

exports.effect = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="logout.all")');

	return doLogoutAll(params.userId, context.$txn, deps);
}
