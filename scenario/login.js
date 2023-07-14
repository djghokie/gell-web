const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

const login = require('../event/login');
const logout = require('../event/logout');

module.exports = function* scenario($actions, deps) {
	const user_ = new State();
	const session_ = new State();
	const scenario = new State();
	scenario.set('user', user_);
	scenario.set('session', session_);

	// WIP: this would keep a history of the event invocations
	let args = yield scenario;

	/**
	 * WIP: there is only an effect now
	 * 	- usually called after authentication
	 */
	const loginEvent = {
		deps,
		user: user_,
		session: session_
	}
	const _login = login.effect(loginEvent);
	yield _login;

	yield* $actions;

	yield _login.then(login_ => {
		return logout.effect({
			deps,
			source: {
				params: {
					sessionKey: { id: login_.id }
				}
			}
		});
	})
}
