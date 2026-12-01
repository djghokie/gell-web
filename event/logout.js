const assert = require('assert');
const _ = require('lodash');

const end = require('gell-session/event/end');

const login = require('../domain/login');

exports.__metadata = {
	name: 'logout',
	description: 'ends a LOGIN session',
	triggers: {
		effect: {
			params: {
				id: 'string',
				ttl: {
					type: 'integer',
					optional: true
				}
			},
			transaction: 'JOIN'
		}
	}
}

async function doLogout(id, ttl, $txn, deps) {
	const { logger, store } = deps.resolve('logger', 'store');

	assert(id, 'id is required');

	const login$ = await store.lookup({ type: login.TYPE, id });

	if (!login$) {
		logger.warn(`no LOGIN session (id=${id}) found`);

		return;
	}

	return end.effect({
		params: {
			ttl
		},
		context: {
			session_: login.materialize(login$),
			$txn
		},
		deps
	});
}

exports.effect = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="logout")');

	const { id, ttl } = params;

	return doLogout(id, ttl, context.$txn, deps);
}
