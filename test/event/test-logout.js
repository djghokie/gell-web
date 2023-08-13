const assert = require('assert');
const _ = require('lodash');

const { init } = require('gell/future');

const endLogin = require('../../event/logout');

const loginScenario = require('../../scenario/login');

describe('logout event', function() {
	let event, login_;

	beforeEach(async function() {
		const [$login] = init(loginScenario([].values(), this.deps));
		
		login_ = await $login.next().value;
		assert(login_);

		event = {
			deps: this.deps
		}
	})

	describe('effect', function() {
		let sessionKey;

		beforeEach(function() {
			sessionKey = { id: login_.id };

			_.set(event, 'params.sessionKey', sessionKey);
		})

		it('returns ended LOGIN session', async function() {
			const login_ = await endLogin.effect(event);

			assert(login_);

			const login$ = login_.snapshot();
			assert(login$.endedTs);
			assert(_.isUndefined(login$.activeTs));
		})

		it('updates ttl', async function() {
			event.params.ttl = 100;

			await endLogin.effect(event);

			const login$ = await this.store.lookup({ id: login_.id, type: 'WEB#LOGIN' });

			assert(login$);
			assert.strictEqual(login$.ttl, 100);
		})

		it('does not fail if LOGIN session missing', async function() {
			event.params.sessionKey = { id: 'foo' }

			await endLogin.effect(event);
		})
	})
})