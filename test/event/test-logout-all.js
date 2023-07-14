const assert = require('assert');

const { init } = require('gell/future');

const logoutAll = require('../../event/logout-all');

const loginScenario = require('../../scenario/login');

describe('logout all event', function() {
	let event, login_;

	beforeEach(async function() {
		const [$login] = init(loginScenario([].values(), this.deps));
		
		login_ = await $login.next().value;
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