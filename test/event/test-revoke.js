const assert = require('assert');
const _ = require('lodash');

const { default: init } = require('gell-future');

const revoke = require('../../event/revoke');
const connection = require('../../scenario/connection');
const { sessionAuthority } = require('../../ut/authority');

describe('revoke websocket session', function() {
	let $connection, event, ws_, $txn;

	beforeEach(async function() {
		const [$sessionAuthority] = init(sessionAuthority());
		browser_ = $sessionAuthority.next({ token: 'unittest' }).value;

		[$connection] = init(connection(browser_, [].values(), this.deps));

		ws_ = await $connection.next().value;  // connect
		await $connection.next().value;  // authorize

        $txn = this.store.write();
		event = {
            params: {
                websocketId: ws_.snapshotAttribute('id')
            },
            context: {
                $txn
            },
			deps: this.deps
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

			const ws$ = await this.store.lookup({ type: 'WEB#WEBSOCKET', id: ws_.id });

			assert.strictEqual(ws$.id, ws_.id);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.status, 'REVOKED');
			assert(!ws$.activeTs);
			assert(ws$.updatedTs);
			// assert(!ws$.ttl);
		})

        it.skip('does nothing if websocket not authorized', async function() {
			await revoke.action(event);
			await $txn.return().value;

			const ws$ = await this.store.lookup({ type: 'WEBSOCKET', id: ws_.id });

			assert.strictEqual(ws$.id, ws_.id);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.status, 'CONNECTED');
        })

        it('does nothing if websocket ended', async function() {
            await $connection.return().value;

			await revoke.action(event);
			await $txn.return().value;

			const ws$ = await this.store.lookup({ type: 'WEB#WEBSOCKET', id: ws_.id });

			assert.strictEqual(ws$.id, ws_.id);
			assert.strictEqual(ws$.type, 'WEB#WEBSOCKET');
			assert.strictEqual(ws$.status, 'ENDED');
        })
    })

})