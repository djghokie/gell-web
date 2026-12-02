const assert = require('assert');

const EventEmitter = require('events');

const { default: State } = require('gell-state');

/**
 * WIP: unclear if this is needed, or if authorizer can be used instead
 */
module.exports = function* userLoader() {
	const state = new State();
	const conf = new State();
	const events = new EventEmitter();

	async function bindUser(context) {
		assert(context, 'request context is required');

		const { session, deps } = context;
		if (session) {
			const { userId } = session.snapshotPartial(['userId']);
			if (userId) {
				const $userIndex = await deps.resolveSingle('$userIndex');
			
				context.user = await $userIndex.next({ id: userId }).value;
	
				return context;
			}
		}
	
		const error = new Error('not authorized');
		error.status = 401;
	
		throw error;
	}

	let args = yield { state, conf, events };

	while (true) args = yield bindUser(args);
}
