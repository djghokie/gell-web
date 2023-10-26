const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

/**
 * Authenticated session scenario
 * 
 * WIP: still working out this scenario
 * 	- the following needs to be set up
 * 		- operations user
 * 		- browser session initiation
 * 		- login
 * 	- where should this be located?
 * 		- gell-web i think
 * 	- perhaps session initiating scenarios should initially yield the session
 * 		- as opposed to the "scenario state"
 * 	- demonstrates on approach to aggregating scenarios
 * 		- pass in scenario to delegate to
 * 		- this scenario "wraps" the other one
 * 
 * @param {*} userName 
 * @param {*} deps 
 */
module.exports = async function* authenticated(userName, deps, $actions) {
	assert(_.isString(userName), 'userName is required');
	assert(deps, 'deps is required');

	async function login() {
		const store = deps.resolveSingle('store');

		const user$ = await store.lookup({ id: userName });
		assert(user$, `no user (userName=${userName}) found`);

		const user = new State();
		user.set('id', user$.id);
		user.set('role', user$.role);

		return user;
	}

	let args = yield login();

	if ($actions) yield* $actions;
}
