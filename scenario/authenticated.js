const assert = require('assert');
const _ = require('lodash');

const user = require('../domain/user')
const logout = require('../event/logout')

/**
 * Authenticated session scenario
 * 
 * WIP: still working this out
 * 	- this scenario wraps another, delegating after "login"
 * 	- $actions could be any $dispatcher
 * 	- no way to pass the authenticated session to $actions
 * 		- could with a call to next() i supposed but thats a little clunky
 */
module.exports = async function* authenticated(userName, deps, $actions) {
	assert(_.isString(userName), 'userName is required');
	assert(deps, 'deps is required');

	async function login() {
		const { logger, store } = deps.resolve('logger', 'store');

		logger.info(`logging in as "${userName}"`);

		const user$ = await store.find('web.user', { userName });
		assert(user$, `no user (userName=${userName}) found`);
	
		const user_ = user.materialize(user$);
	
		return user_;
	}

	try {
		let args = yield login();

		if ($actions) yield* $actions;
	} finally {
		await logout.effect({
			params: {
				sessionKey: {
					type: 'FOO',
					id: 'bar'
				}
			},
			deps
		});
	}
}
