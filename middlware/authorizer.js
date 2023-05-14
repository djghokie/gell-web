const assert = require('assert');

const EventEmitter = require('events');

const { State } = require('gell');

/**
 * Performs API authorization
 * 
 * WIP: this was ported from gell-http "protectedApi" handler
 * 
 * @param {*} allowedRoles 
 */
module.exports = function* apiAuthorizer(cookieName, allowedRoles) {
	const state = new State();
	const conf = new State();
	const events = new EventEmitter();

	async function authorize(context) {
		assert(context, 'request context is required');

		const { session } = context;

		assert(session, 'no BROWSER session associated with request context');

		let isAuthorized = false;
	
		const { $sessionAuthority, $userIndex, } = await context.deps.resolve(
			'$sessionAuthority',
			'$userIndex',
			);
	
		const { roles, isAuthenticated } = session.snapshotPartial(['roles', 'isAuthenticated'], 'server');
	
		if (isAuthenticated) {
			// let allowedRoles = config.get('allowedRoles');
			if (allowedRoles) {
				// TODO: probably use lodash intersection
				isAuthorized = allowedRoles.find(ar => roles.find(r => r === ar));
			}
			else isAuthorized = true;
		}
	
		if (isAuthorized) {
			context.user = await $userIndex.next({ id: session.get('userId') }).value;
	
			return context;
		}
	
		let error = new Error('not authorized');
		error.status = 401;
	
		throw error;
	}

	let args = yield { state, conf, events };

	while (true) args = yield authorize(args);
}
