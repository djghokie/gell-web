const assert = require('assert');
const _ = require('lodash');

const { all: materializeAll } = require('gell-state/materialize');

const logoutAll = require('./logout-all');
const login = require('../domain/login');

exports.__metadata = {
	name: 'login',
	description: 'initiates a LOGIN session for an authenticated user',
	triggers: {
		effect: {
			params: {
				endActive: {
					type: 'boolean',
					optional: true
				},
				context: {
					type: 'object',
					optional: true
				}
			},
			context: {
				user_: 'state',
				browser_: 'state'
			},
			transaction: 'JOIN'
		}
	}
}

async function doLogin(user_, browser_, endActive, loginContext, $txn, deps) {
	const { logger } = deps.resolve('logger');

	assert(user_, 'user_ is required');
	assert(browser_, 'browser_ is required');

	const { id: userId, userName } = user_.snapshotPartial(['id', 'userName']);
	const { id, primaryRole } = browser_.snapshotPartial(['id', 'primaryRole']);

	logger.info(`logging in user (id=${userId})`);

	if (endActive) {
		await logoutAll.effect({
			params: {
				userId
			},
			context: {
				$txn
			},
			deps
		});
	}

	const login_ = login.materialize({
		id,
		userId,
		userName,
		persona: primaryRole,
		activeTs: Date.now()
	});

	if (loginContext) materializeAll(loginContext, login_);

	$txn.next({ operation: 'put', item: login_ });

	return login_;
}

exports.effect = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="login")');

	const { endActive, context: loginContext } = params;
	const { user_, browser_, $txn } = context;

	return doLogin(user_, browser_, endActive, loginContext, $txn, deps);
}
