const { v4: uuid } = require('uuid');

const { State } = require('gell');

const connect = require('../event/connect');
const authorize = require('../event/authorize');
const disconnect = require('../event/disconnect');

module.exports = function* scenario($actions, deps) {
	const scenario = new State();

	// WIP: this would keep a history of the event invocations
	let args = yield scenario;

	const connectionId = uuid();
	
	try {
		const connectEvent = {
			deps,
			params: {
				connectionId
			}
		}
		const _connection = connect.effect(connectEvent);
		yield _connection;

		const session = new State();
		session.set('isNew', false);
		session.set('userId', 'setme');

		yield authorize.action({
			deps,
			params: {
			},
			context: {
				connectionId,
				session
			}
		});

		yield* $actions;
	} finally {
		return disconnect.effect({
			deps,
			source: {},
			context: {
				connectionId
			}
		});
	}
}
