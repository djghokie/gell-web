const assert = require('assert');

const connect = require('../../event/connect');

describe('connect events', function() {
	let event, $txn;

	beforeEach(function() {
		$txn = this.store.write();

		event = {
			context: {
				$txn
			},
			deps: this.deps
		}
	})

	describe('effect', function() {
		beforeEach(function() {
			event.params = {
				connectionId: '1234'
			}
		})

		it('returns WEBSOCKET connection', async function() {
			const ws_ = await connect.effect(event);
			await $txn.return().value;
			assert(ws_);

			const ws$ = ws_.snapshot();

			assert(ws$.id);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
		})

		it('saves WEBSOCKET connection', async function() {
			await connect.effect(event);
			await $txn.return().value;

			const ws$ = this.store.saved[0];

			assert(ws$.id);
			assert(ws$.initiatedTs);
			// assert(!ws$.activeTs);  // WIP: do we really need this to be active?; no user associated
			assert.strictEqual(ws$.authorized, false);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			// assert.strictEqual(ws$.status, 'CONNECTED');
		})

		it('sets ttl', async function() {
			await connect.effect(event);
			await $txn.return().value;

			const ws$ = this.store.saved[0];

			assert.strictEqual(ws$.ttl, Math.round((ws$.initiatedTs + (5*60*1000)) / 1000));
		})
	})
})