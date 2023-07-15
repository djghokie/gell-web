const assert = require('assert');

const { State } = require('gell');
const { init } = require('gell/future');

const authorize = require('../../event/authorize');
const connection = require('../../scenario/connection');

const browser = require('../../domain/browser');

/**
 * WIP: move this to gell-web
 * 	- this is the browser session authority
 */
function* sessionAuthority() {
	let args = yield new State();

	while (true) {
		const { token } = args;

		let session = browser.materialize({
			userId: 'test'
		});

		if (token.status === 'EXPIRED') {
			session.set('isNew', true, 'server');
			session.set('roles', ['anonymous']);
		}

		args = yield session;
	}
}
 
describe('authorize event', function() {
	let event, ws_;

	beforeEach(async function() {
		const [$sessionAuthority] = init(sessionAuthority());
		const [$connection] = init(connection([].values(), this.deps));

		ws_ = await $connection.next().value;

		event = {
			deps: this.deps.branch({ $sessionAuthority })
		};
	})

	describe('action', function() {
		beforeEach(function() {
			event.source = {
				token: '1234'
			}
			event.context = {
				connectionId: ws_.id
			}
		})

		it('returns WEBSOCKET session', async function() {
			const ws_ = await authorize.action(event);
			assert(ws_);  // not the session yet

			const ws$ = ws_.snapshot();
			assert(ws$);
			assert.strictEqual(ws$.type, 'WEBSOCKET');
			assert.strictEqual(ws$.userId, 'test');
			assert.strictEqual(ws$.authorized, true);
		})

		it('saves WEBSOCKET session with correct attributes', async function() {
			await authorize.action(event);

			const ws$ = await this.store.lookup({ type: 'WEBSOCKET', id: ws_.id });

			assert(ws$);
			assert.strictEqual(ws$.type, 'WEBSOCKET');
			assert.strictEqual(ws$.userId, 'test');
			assert.strictEqual(ws$.authorized, true);
		})
	})
})