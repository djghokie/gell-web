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
		})
	})
})