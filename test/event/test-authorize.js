const assert = require('assert');

const { default: init } = require('gell-future');

const authorize = require('../../event/authorize');
const connection = require('../../scenario/connection');
const { sessionAuthority } = require('../../ut/authority');
const websocket = require('../../domain/websocket');

describe('authorize event', function() {
	let event, ws_, browser_, $txn, existing$;

	beforeEach(async function() {
		const [$sessionAuthority] = init(sessionAuthority());
		browser_ = $sessionAuthority.next({ token: 'unittest' }).value;

		const [$connection] = init(connection(browser_, [].values(), this.deps));

		ws_ = await $connection.next().value;

		$txn = this.store.write();

		event = {
			deps: this.deps.branch({ $sessionAuthority })
		};

		const { userId } = browser_.snapshot();

		const ws1$ = websocket.materialize({
			activeTs: Date.now(),
			userId
		}).snapshot();
		const ws2$ = websocket.materialize({
			activeTs: Date.now(),
			userId
		}).snapshot();

		await this.store.save(ws1$);
		await this.store.save(ws2$);

		existing$ = [ws1$, ws2$];
	})

	describe('effect', function() {
		beforeEach(function() {
			event.params = {
				connectionId: ws_.id,
			}
			event.context = {
				browser_,
				$txn
			}
		})
	
		it('returns WEBSOCKET session', async function() {
			const ws_ = await authorize.effect(event);
			await $txn.return().value;
			assert(ws_);  // not the session yet

			const ws$ = ws_.snapshot();
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.userId, 'test');
			assert.strictEqual(ws$.status, 'AUTHORIZED');
			assert(!ws$.ttl);
		})

		it('saves WEBSOCKET session with correct attributes', async function() {
			await authorize.effect(event);
			await $txn.return().value;

			const ws$ = await this.store.lookup({ type: 'WEB#WEBSOCKET', id: ws_.id });

			assert.strictEqual(ws$.id, ws_.id);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.userId, 'test');
			assert.strictEqual(ws$.status, 'AUTHORIZED');
			assert(ws$.activeTs);
			assert(ws$.updatedTs);
			assert(!ws$.ttl);
		})
	})

	describe('action', function() {
		beforeEach(function() {
			event.params = {
			}
			event.context = {
				connectionId: ws_.id,
				browser_,
				$txn
			}
		})

		it('returns WEBSOCKET session', async function() {
			const ws_ = await authorize.action(event);
			await $txn.return().value;
			assert(ws_);  // not the session yet

			const ws$ = ws_.snapshot();
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.userId, 'test');
			assert(ws$.activeTs);
		})

		it('saves WEBSOCKET session with correct attributes', async function() {
			await authorize.action(event);
			await $txn.return().value;

			const ws$ = await this.store.lookup({ type: 'WEB#WEBSOCKET', id: ws_.id });

			assert.strictEqual(ws$.id, ws_.id);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.userId, 'test');
			assert(ws$.activeTs);
			assert(!ws$.ttl);
		})

		it('saves context', async function() {
			event.params.context = { message: 'gello!' }

			await authorize.action(event);
			await $txn.return().value;

			const ws$ = await this.store.lookup({ type: 'WEB#WEBSOCKET', id: ws_.id });

			assert(ws$);
			assert.deepStrictEqual(ws$.context, { message: 'gello!' });
		})

		describe('keep existing concurrency strategy', function() {
			beforeEach(async function() {
				event.context.$existing = existing$.values();
				event.params.concurrentStrategy = 'KEEP_EXISTING';
			})

			it('does not authorize connection if existing', async function() {
				await authorize.action(event);
				await $txn.return().value;

				const ws$ = await this.store.lookup({ type: 'WEB#WEBSOCKET', id: ws_.id });
	
				assert.strictEqual(ws$.status, 'REVOKED');
				assert(!ws$.userId);
			})

			it('existing connections remain authorized', async function() {
				await authorize.action(event);
				await $txn.return().value;

				await this.store.lookup({ type: 'WEBSOCKET', id: ws_.id });
	
				assert(existing$[0].activeTs);
				assert(existing$[1].activeTs);
			})
		})

		describe('revoke active concurrency strategy', function() {
			beforeEach(async function() {
				event.params.concurrentStrategy = 'REVOKE';
				event.context.$existing = existing$.values();
			})

			it('authorizes new connection', async function() {
				await authorize.action(event);
				await $txn.return().value;

				const ws$ = await this.store.lookup({ type: 'WEB#WEBSOCKET', id: ws_.id });
	
				assert.strictEqual(ws$.status, 'AUTHORIZED');
			})

			it('revokes existing connections', async function() {
				await authorize.action(event);
				await $txn.return().value;

				const ws1$ = await this.store.lookup({ type: websocket.TYPE, id: existing$[0].id });
				const ws2$ = await this.store.lookup({ type: websocket.TYPE, id: existing$[1].id });

				assert.strictEqual(ws1$.status, 'REVOKED');
				assert.strictEqual(ws2$.status, 'REVOKED');
			})
		})
	})
})