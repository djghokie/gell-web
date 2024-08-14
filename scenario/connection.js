const { v4: uuid } = require('uuid');

const { State } = require('gell');

const connect = require('../event/connect');
const authorize = require('../event/authorize');
const disconnect = require('../event/disconnect');

module.exports = function* scenario($actions, deps) {
	const scenario = new State();

	const { store } = deps.resolve('store');

	// WIP: this would keep a history of the event invocations
	let args = yield scenario;

	const connectionId = uuid();
	
	try {
		let $txn = store.write();
		const connectEvent = {
			deps,
			params: {
				connectionId
			},
			context: { $txn }
		}
		const _connection = connect.effect(connectEvent).finally(z => $txn.return().value);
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
		const $txn = store.write();

		return disconnect.effect({
			params: {
				connectionId,
			},
			context: {
				$txn
			},
			deps,
		})
		.finally(z => $txn.return().value)
		;
	}
}
