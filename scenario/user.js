const assert = require('assert');
const _ = require('lodash');

const user = require('../domain/user')
const logout = require('../event/logout')

/**
 * Login as the specified user, then yield action events
 * 
 * WIP: this is still being worked out
 * 	- this does not dispatch the actions, just yields the event object
 * 	- a $dispatcher could be passed in
 * 		- this is probably the correct approach
 * 
 * @param {*} userName 
 * @param {*} deps 
 */
module.exports = async function* userSession(userName, deps) {
	assert(_.isString(userName), 'userName is required');
	assert(deps, 'deps is required');

	const { logger, store } = deps.resolve('logger', 'store');

	logger.info(`logging in as "${userName}"`);

	const user$ = await store.find('web.user', { userName });
	assert(user$, `no user (userName=${userName}) found`);

	const user_ = user.materialize(user$);

	try {
		yield user_;

		/**
		 * WIP: dispatch the actions here or just return the events?
		 */
		while (true) yield {
			source: {},
			caller: user_,
			deps
		};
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