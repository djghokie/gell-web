const assert = require('assert');

const ping = require('../../event/ping');

describe('ping events', function() {
	let event;

	beforeEach(function() {
		event = this.event();
	})

	describe('action', function() {
		it('works', function() {
			return ping.action(event);
		})
	})
})