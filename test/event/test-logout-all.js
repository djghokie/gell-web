const assert = require('assert');
const _ = require('lodash');

const logoutAll = require('../../event/logout-all');
const login = require('../../domain/login');

describe('logout all event', function() {
	let event, logins_, $txn;

	beforeEach(async function() {
		logins_ = [
			login.materialize({ userId: 'test', activeTs: Date.now() }),
			login.materialize({ userId: 'test', activeTs: Date.now() }),
			login.materialize({ userId: 'other', activeTs: Date.now() })
		];
		for (const login_ of logins_) await this.store.save(login_);

		$txn = this.store.write();

		event = {
			params: {
				userId: 'test'
			},
			context: {
				$txn
			},
			deps: this.deps
		}
	})

	describe('effect', function() {
		it('returns ended LOGIN sessions', async function() {
			const ended_ = await logoutAll.effect(event);
			await $txn.return().value;

			assert.strictEqual(ended_.length, 2);
		})

		it('ends active LOGIN sessions of the user', async function() {
			await logoutAll.effect(event);
			await $txn.return().value;

			const [first$, second$, other$] = await Promise.all(logins_.map(l_ => this.store.lookup({ type: login.TYPE, id: l_.id })));

			assert(first$.endedTs);
			assert(second$.endedTs);
			assert(!other$.endedTs);
		})
	})
})
