const assert = require('assert');

const logoutAll = require('../../event/logout-all');

const loginScenario = require('../../scenario/login');

// WIP: fix this
describe.skip('logout all event', function() {
	let event, login_;

	beforeEach(async function() {
		const $login = loginScenario('test', this.deps);
		
		login_ = (await $login.next()).value;
		assert(login_);

		event = {
			deps: this.deps,
			$active: [{ id: login_.id }].values()
		}
	})

	describe('effect', function() {
		it('works', function() {
			return logoutAll.effect(event);
		})
	})
})