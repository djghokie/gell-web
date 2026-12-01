const assert = require('assert');
const _ = require('lodash');

const { default: init } = require('gell-future');
const { default: State } = require('gell-state');

const bus = require('gell-dispatch/bus');

const handler = require('../../api/handler');

const EVENTS = {
	'web.echo': {
		__metadata: {
			name: 'web.echo',
			triggers: {
				action: {},
				api: {}
			}
		},

		action: async ({ caller, source, params, deps }) => ({ trigger: 'action', caller, source, params, deps }),

		api: async ({ caller, source, params, deps }) => ({ trigger: 'api', caller, source, params, deps })
	}
}

function* resolver(events) {
	let route = yield new State();

	while (true) {
		const [eventName, triggerName] = route.split('#');
		const eventModule = events[eventName];
		const f = eventModule && triggerName ? eventModule[triggerName] : undefined;

		route = yield [eventModule, { resource: eventModule, f }, { resource: eventName, f: triggerName }];
	}
}

describe('api handler', function() {
	let $bus, session_;

	beforeEach(function() {
		const [$resolver] = init(resolver(EVENTS));

		[$bus] = init(bus($resolver, [], this.deps));

		session_ = new State();
		session_.set('userId', 'dan');

		this.handle = (trigger, req, deps=this.deps) => {
			const [$handler] = init(handler($bus, trigger));

			return $handler.next({ req, session: session_, deps }).value;
		}
	})

	it('requires a bus', function() {
		assert.throws(z => init(handler(undefined, 'action')));
	})

	it('requires a trigger', function() {
		assert.throws(z => init(handler($bus)));
	})

	describe('action trigger', function() {
		let req;

		beforeEach(function() {
			req = {
				method: 'POST',
				query: { _event: ['web', 'echo'] },
				body: { message: 'gello' }
			}
		})

		it('invokes the action trigger of the event named by the path', async function() {
			const result = await this.handle('action', req);

			assert.strictEqual(result.trigger, 'action');
		})

		it('passes POST body as params', async function() {
			const result = await this.handle('action', req);

			assert.deepStrictEqual(result.params, { message: 'gello' });
		})

		it('passes session as caller and request as source', async function() {
			const result = await this.handle('action', req);

			assert.strictEqual(result.caller, session_);
			assert.strictEqual(result.source, req);
		})
	})

	describe('api trigger', function() {
		it('passes GET query as params', async function() {
			const req = {
				method: 'GET',
				query: { _event: ['web', 'echo'], id: '1234' }
			}

			const result = await this.handle('api', req);

			assert.strictEqual(result.trigger, 'api');
			assert.strictEqual(result.params.id, '1234');
		})
	})

	it('passes request deps through to the event', async function() {
		const requestDeps = this.deps.branch();
		requestDeps.define('requestScoped', 'gello');

		const result = await this.handle('action', {
			method: 'POST',
			query: { _event: ['web', 'echo'] },
			body: {}
		}, requestDeps);

		assert.strictEqual(result.deps.resolveSingle('requestScoped'), 'gello');
		assert.strictEqual(this.deps.resolveSingle({ name: 'requestScoped', optional: true }), undefined);
	})

	it('rejects unknown events', function() {
		return assert.rejects(this.handle('action', {
			method: 'POST',
			query: { _event: ['web', 'unknown'] },
			body: {}
		}));
	})
})
