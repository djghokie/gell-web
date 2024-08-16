const assert = require('assert');
const _ = require('lodash');

const { init } = require('gell/future');

const revoke = require('../../event/revoke');
const connection = require('../../scenario/connection');
const { sessionAuthority } = require('../../ut/authority');
const websocket = require('../../domain/websocket');
const browser = require('../../domain/browser');

describe('revoke websocket session', function() {
	let event, ws_, session_, browser_, $txn;

	beforeEach(async function() {
		const [$sessionAuthority] = init(sessionAuthority());
		const [$connection] = init(connection([].values(), this.deps));

		ws_ = await $connection.next().value;  // connect
		await $connection.next().value;  // authorize

		session_ = $sessionAuthority.next({ token: 'unittest' }).value;

		browser_ = browser.materialize({
			userId: '100'
		});

        $txn = this.store.write();
		event = {
            params: {
                websocketId: ws_.get('id')
            },
            context: {
                $txn
            },
			deps: this.deps.branch({ $sessionAuthority })
		};
	})

    describe('action', function() {
		it('returns WEBSOCKET session', async function() {
			const ws_ = await revoke.action(event);
			await $txn.return().value;

			const ws$ = ws_.snapshot();
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.status, 'REVOKED');
			assert(!ws$.activeTs);
			assert(ws$.updatedTs);
			// assert(!ws$.ttl);
		})

		it('saves WEBSOCKET session with correct attributes', async function() {
			await revoke.action(event);
			await $txn.return().value;

			const ws$ = await this.store.lookup({ type: 'WEBSOCKET', id: ws_.id });

			assert.strictEqual(ws$.id, ws_.id);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.status, 'REVOKED');
			assert(!ws$.activeTs);
			assert(ws$.updatedTs);
			// assert(!ws$.ttl);
		})
    })

})