const assert = require('assert');
const _ = require('lodash');

const user = require('../domain/user')
const logout = require('../event/logout')

module.exports = async function* login(userName, deps) {
	assert(_.isString(userName), 'userName is required');
	assert(deps, 'deps is required');

	const { logger, store } = deps.resolve('logger', 'store');

	logger.info(`logging in as "${userName}"`);

	/*
	const loginEvent = {
		deps,
		user: user_,
		session: session_
	}
	const _login = login.effect(loginEvent);
	*/

	const user$ = await store.find('web.user', { userName });
	assert(user$, `no user (userName=${userName}) found`);

	const user_ = user.materialize(user$);

	try {
		yield user_;

		// WIP: now dispatch action events until return
		// yield* $actions;
	} finally {
		return logout.effect({
			deps,
			params: {
				// sessionKey: { id: login_.id }
				sessionKey: { type: 'FOO', id: 'bar' }
			}
		});
	}
}