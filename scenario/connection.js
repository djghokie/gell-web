const assert = require('assert');

const { v4: uuid } = require('uuid');

const { default: State } = require('gell-state');

const connect = require('../event/connect');
const authorize = require('../event/authorize');
const disconnect = require('../event/disconnect');

module.exports = function* scenario(browser_, $actions, deps) {
	assert(browser_, 'browser_ is required');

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
		let _connection = connect.effect(connectEvent).finally(z => $txn.return().value);
		yield _connection;

		$txn = store.write();
		yield authorize.action({
			deps,
			params: {
			},
			context: {
				connectionId,
				browser_,
				$txn
			}
		})
		.finally(z => $txn.return().value);
		;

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
