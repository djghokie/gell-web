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

		it('ends WEBSOCKET connection', async function() {
			await disconnect.effect(event);

			const ws$ = await this.store.lookup({ id: ws_.id, type: 'WEB#WEBSOCKET' });

			assert(ws$);
			assert(ws$.endedTs);
			assert(ws$.updatedTs);
		})

		it('updates ttl', async function() {
			event.params.ttl = 100;

			await disconnect.effect(event);

			const ws$ = await this.store.lookup({ id: ws_.id, type: 'WEB#WEBSOCKET' });

			assert(ws$);
			assert.strictEqual(ws$.ttl, 100);
		})

		it('fails if connection not found', async function() {
			event.params.connectionId = 'unknown';

			return assert.rejects(z => disconnect.effect(event))
		})
	})
})