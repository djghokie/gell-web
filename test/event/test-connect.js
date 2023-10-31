const assert = require('assert');

const connect = require('../../event/connect');

describe('connect events', function() {
	let event;

	beforeEach(function() {
		event = {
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

			assert(ws_);

			const ws$ = ws_.snapshot();

			assert(ws$.id);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
		})

		it('saves WEBSOCKET connection', async function() {
			await connect.effect(event);

			const ws$ = this.store.saved[0];

			assert(ws$.id);
			assert(ws$.activeTs);
			assert.strictEqual(ws$.authorized, false);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
		})
	})
})