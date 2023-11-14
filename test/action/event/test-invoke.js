const assert = require('assert');

const { init } = require('gell/future');
// const dispatcher = require('gell-session/dispatcher');
const anonymous = require('../../../authority/anonymous');
const dispatcher = require('../../../action/dispatcher');

const invoke = require('../../../action/event/invoke');

describe('invoke event', function() {
	describe('api', function() {
		let context;

		beforeEach(function() {
			const [$sessionAuthority] = init(anonymous());

			const catalog = {
				ping: event => {
					return { message: 'pong' }
				}
			}

			/**
			 * WIP: dispatcher should have option to fail on unknown action
			 */
			const [$dispatcher] = init(dispatcher(catalog, this.deps));

			context = {
				req: {
					body: {}
				},
				session: $sessionAuthority.next().value,
				deps: this.deps.branch({ $dispatcher })
			}
		})

		it('rejects if action not found', async function() {
			context.req.body = {
				action: 'fubar'
			};

			await assert.rejects(z => invoke.api(context));
		})

		it('returns INVOCATION session', async function() {
			context.req.body = {
				action: 'ping'
			};

			const inv_ = await invoke.api(context);
			assert(inv_);

			const inv$ = inv_.snapshot();
			assert(inv$.id);
			assert(inv$.initiatedTs);
			assert(inv$.endedTs);
			assert(inv$.target);

			// console.debug('$$$$$$', inv$);
		})
	})
})