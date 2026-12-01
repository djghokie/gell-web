const assert = require('assert');
const _ = require('lodash');

const logout = require('../../event/logout');
const login = require('../../domain/login');

describe('logout event', function() {
	let event, login_, $txn;

	beforeEach(async function() {
		login_ = login.materialize({ userId: 'test', activeTs: Date.now() });
		await this.store.save(login_);

		$txn = this.store.write();

		event = {
			params: {
				id: login_.id
			},
			context: {
				$txn
			},
			deps: this.deps
		}
	})

	describe('effect', function() {
		it('returns ended LOGIN session', async function() {
			const ended_ = await logout.effect(event);
			await $txn.return().value;

			const login$ = ended_.snapshot();

			assert(login$.endedTs);
			assert.strictEqual(login$.status, 'ENDED');
			assert(_.isUndefined(login$.activeTs));
		})

		it('saves ended LOGIN session', async function() {
			await logout.effect(event);
			await $txn.return().value;

			const login$ = await this.store.lookup({ type: login.TYPE, id: login_.id });

			assert(login$.endedTs);
			assert(_.isUndefined(login$.activeTs));
		})

		it('updates ttl', async function() {
			event.params.ttl = 100;

			await logout.effect(event);
			await $txn.return().value;

			const login$ = await this.store.lookup({ type: login.TYPE, id: login_.id });

			assert.strictEqual(login$.ttl, 100);
		})

		it('does not fail if LOGIN session missing', async function() {
			event.params.id = 'foo';

			const ended_ = await logout.effect(event);
			await $txn.return().value;

			assert(_.isUndefined(ended_));
		})
	})
})
