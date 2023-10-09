const assert = require('assert');

const { State } = require('gell');
const { init } = require('gell/future');

const authorize = require('../../event/authorize');
const connection = require('../../scenario/connection');
const { sessionAuthority } = require('../../ut/authority');
const websocket = require('../../domain/websocket');

describe('authorize event', function() {
	let event, ws_, session_;

	beforeEach(async function() {
		const [$sessionAuthority] = init(sessionAuthority());
		const [$connection] = init(connection([].values(), this.deps));

		ws_ = await $connection.next().value;

		session_ = $sessionAuthority.next({ token: 'unittest' }).value;

		event = {
			deps: this.deps.branch({ $sessionAuthority })
		};
	})

	describe('action', function() {
		beforeEach(function() {
			const session = new State();

			event.params = {
				token: '1234'
			}
			event.context = {
				connectionId: ws_.id,
				session: session_
			}
		})

		it('returns WEBSOCKET session', async function() {
			const ws_ = await authorize.action(event);
			assert(ws_);  // not the session yet

			const ws$ = ws_.snapshot();
			assert(ws$);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.userId, 'test');
			assert.strictEqual(ws$.authorized, true);
		})

		it('saves WEBSOCKET session with correct attributes', async function() {
			await authorize.action(event);

			const ws$ = await this.store.lookup({ type: 'WEBSOCKET', id: ws_.id });

			assert(ws$);
			assert.strictEqual(ws$.id, ws_.id);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.userId, 'test');
			assert.strictEqual(ws$.authorized, true);
		})

		it('saves context', async function() {
			event.params.context = { message: 'gello!' }

			await authorize.action(event);

			const ws$ = await this.store.lookup({ type: 'WEBSOCKET', id: ws_.id });

			assert(ws$);
			assert.deepStrictEqual(ws$.context, { message: 'gello!' });
		})

		// NOTE: now passing in token
		it.skip('fails if token is invalid', async function() {
			event.params.token = { status: 'EXPIRED' }

			return assert.rejects(z =>  authorize.action(event));
		})

		describe('keep existing concurrency strategy', function() {
			let existing$;

			beforeEach(async function() {
				const ws1$ = websocket.materialize({
					authorized: true
				}).snapshot();
				const ws2$ = websocket.materialize({
					authorized: true
				}).snapshot();

				await this.store.save(ws1$);
				await this.store.save(ws2$);

				existing$ = [ws1$, ws2$];

				event.context.$existing = existing$.values();
				event.params.concurrentStrategy = 'KEEP_EXISTING';
			})

			it('does not authorize connection if existing', async function() {
				await authorize.action(event);
	
				const ws$ = await this.store.lookup({ type: 'WEBSOCKET', id: ws_.id });
	
				assert.strictEqual(ws$.authorized, false);
			})

			it('existing connections remain authorized', async function() {
				await authorize.action(event);
	
				await this.store.lookup({ type: 'WEBSOCKET', id: ws_.id });
	
				assert.strictEqual(existing$[0].authorized, true);
				assert.strictEqual(existing$[1].authorized, true);
			})
		})

		describe('revoke active concurrency strategy', function() {
			let existing$;

			beforeEach(async function() {
				const ws1$ = websocket.materialize({
					activeTs: new Date(),
					authorized: true
				}).snapshot();
				const ws2$ = websocket.materialize({
					activeTs: new Date(),
					authorized: true
				}).snapshot();

				await this.store.save(ws1$);
				await this.store.save(ws2$);

				existing$ = [ws1$, ws2$];

				event.params.concurrentStrategy = 'REVOKE';
				event.context.$existing = existing$.values();
			})

			it('authorizes new connection', async function() {
				await authorize.action(event);
	
				const ws$ = await this.store.lookup({ type: 'WEBSOCKET', id: ws_.id });
	
				assert.strictEqual(ws$.authorized, true);
			})

			it('revokes existing connections', async function() {
				await authorize.action(event);
	
				const ws$ = await this.store.lookup({ type: 'WEBSOCKET', id: ws_.id });
	
				assert.strictEqual(existing$[0].authorized, false);
				assert(existing$[0].activeTs);  // still active

				assert.strictEqual(existing$[1].authorized, false);
				assert(existing$[1].activeTs);  // still active
			})
		})
	})
})