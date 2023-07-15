const assert = require('assert');

const { init } = require('gell/future');

const disconnect = require('../../event/disconnect');
const connection = require('../../scenario/connection');

describe('disconnect events', function() {
	let event, ws_;

	beforeEach(async function() {
		const [$connection] = init(connection([].values(), this.deps));

		ws_ = await $connection.next().value;

		event = {
			deps: this.deps
		}
	})

	describe('effect', function() {
		beforeEach(function() {
			event.params = {
				connectionId: ws_.id
			}
		})

		it('returns WEBSOCKET connection', async function() {
			const ws_ = await disconnect.effect(event);

			assert(ws_);
		})
	})
})