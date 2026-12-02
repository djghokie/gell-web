const assert = require('assert');
const _ = require('lodash');

const { default: init } = require('gell-future');

const disconnect = require('../../event/disconnect');
const connection = require('../../scenario/connection');
const { sessionAuthority } = require('../../ut/authority');

describe('disconnect events', function() {
	let event, ws_, $connection;

	beforeEach(async function() {
		const [$sessionAuthority] = init(sessionAuthority());
		browser_ = $sessionAuthority.next({ token: 'unittest' }).value;


		const deps = this.deps.branch({ $sessionAuthority })

		const [$c] = init(connection(browser_, [].values(), deps));
		$connection = $c;

		ws_ = await $connection.next().value;

		event = {
			deps,
			params: {}
		}
	})

	describe('effect', function() {
		let $txn;

		beforeEach(function() {
			$txn = this.store.write();

			event.params = {
				connectionId: ws_.id				
			}
			event.context = { $txn }
		})

		it('returns WEBSOCKET connection', async function() {
			const ws_ = await disconnect.effect(event);
			await $txn.return().value;

			const ws$ = ws_.snapshot();

			assert(ws$.endedTs);
			assert(ws$.updatedTs);
			assert(_.isUndefined(ws$.activeTs));
			assert.strictEqual(ws$.status, 'ENDED');
		})

		it('ends WEBSOCKET connection', async function() {
			await disconnect.effect(event);
			await $txn.return().value;

			const ws$ = await this.store.lookup({ id: ws_.id, type: 'WEB#WEBSOCKET' });

			assert(ws$.endedTs);
			assert(ws$.updatedTs);
			assert(_.isUndefined(ws$.activeTs));
			assert.strictEqual(ws$.status, 'ENDED');
		})

		it('updates ttl', async function() {
			event.params.ttl = 100;

			await disconnect.effect(event);
			await $txn.return().value;

			const ws$ = await this.store.lookup({ id: ws_.id, type: 'WEB#WEBSOCKET' });

			assert(ws$);
			assert.strictEqual(ws$.ttl, 100);
		})

		it('fails if connection not found', async function() {
			event.params.connectionId = 'unknown';

			return assert.rejects(z => disconnect.effect(event))
		})

		it('works after authorization', async function() {
			await $connection.next().value;

			await disconnect.effect(event);
			await $txn.return().value;

			const ws$ = await this.store.lookup({ id: ws_.id, type: 'WEB#WEBSOCKET' });

			assert(ws$);
			assert(ws$.endedTs);
			assert(ws$.updatedTs);
		})
	})

	it('using scenario', async function() {
		await $connection.next().value;
		await $connection.return().value;

		const ws$ = await this.store.lookup({ id: ws_.id, type: 'WEB#WEBSOCKET' });

		assert(ws$);
		assert(ws$.endedTs);
		assert(ws$.updatedTs);
	})
})