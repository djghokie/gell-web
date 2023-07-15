const { v4: uuid } = require('uuid');

const { State } = require('gell');

const connect = require('../event/connect');

// const logout = require('../event/logout');

module.exports = function* scenario($actions, deps) {
	const scenario = new State();

	// WIP: this would keep a history of the event invocations
	let args = yield scenario;

	const connectionId = uuid();

	/**
	 * WIP: there is only an effect now
	 * 	- usually called after authentication
	 */
	const connectEvent = {
		deps,
		params: {
			connectionId
		}
	}
	const _connection = connect.effect(connectEvent);
	yield _connection;

	yield* $actions;

	yield _connection.then(login_ => {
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
