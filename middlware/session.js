const assert = require('assert');

const EventEmitter = require('events');

const { default: State } = require('gell-state');
const { materialize } = require('gell-cookie/work');

module.exports = function* sessionLoader(cookieName) {
	assert(cookieName, 'cookieName is required');

	const state = new State();
	const conf = new State();
	const events = new EventEmitter();

	async function bindSession(context) {
		assert(context, 'request context is required');

		const { $sessionAuthority } = await context.deps.resolve(
			'$sessionAuthority',
			);
	
		const [token] = materialize(context.req, cookieName);
	
		context.session = $sessionAuthority.next({ token }).value;;
	}

	let args = yield { state, conf, events };

	while (true) args = yield bindSession(args);
}
