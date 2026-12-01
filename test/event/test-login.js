const assert = require('assert');
const _ = require('lodash');

const login = require('../../event/login');
const user = require('gell-user/domain/user');
const browser = require('../../domain/browser');

describe('login event', function() {
	let event, browser_, user_, $txn;

	beforeEach(function() {
		browser_ = browser.materialize();
		browser_.set('primaryRole', 'admin');

		user_ = user.materialize({ userName: 'dan' });

		$txn = this.store.write();

		event = {
			params: {},
			context: {
				user_,
				browser_,
				$txn
			},
			deps: this.deps
		}
	})

	describe('effect', function() {
		it('returns LOGIN session', async function() {
			const login_ = await login.effect(event);
			await $txn.return().value;

			const login$ = login_.snapshot();

			assert.strictEqual(login$.id, browser_.id);
			assert.strictEqual(login$.type, 'WEB#LOGIN');
			assert.strictEqual(login$.userId, user_.id);
			assert.strictEqual(login$.userName, 'dan');
			assert.strictEqual(login$.persona, 'admin');
			assert(login$.activeTs);
		})

		it('saves LOGIN session', async function() {
			await login.effect(event);
			await $txn.return().value;

			const login$ = await this.store.lookup({ type: 'WEB#LOGIN', id: browser_.id });

			assert(login$);
			assert(login$.activeTs);
		})

		it('ends any active login sessions', async function() {
			const active_ = await login.effect({
				...event,
				context: { ...event.context, browser_: browser.materialize() }
			});
			await $txn.return().value;

			$txn = this.store.write();
			event.context.$txn = $txn;
			event.params.endActive = true;

			await login.effect(event);
			await $txn.return().value;

			const ended$ = await this.store.lookup({ type: 'WEB#LOGIN', id: active_.id });

			assert(ended$.endedTs);
			assert(_.isUndefined(ended$.activeTs));
		})

		it('supports additional context attributes', async function() {
			event.params.context = { org: 'acme' };

			const login_ = await login.effect(event);
			await $txn.return().value;

			assert.strictEqual(login_.snapshot().org, 'acme');
		})
	})
})
