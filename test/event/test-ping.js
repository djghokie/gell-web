const assert = require('assert');

const { DependencyContainer } = require('gell');

const ping = require('../../../web/event/ping');

describe('ping events', function() {
	let event;

	beforeEach(function() {
		event = {
			deps: new DependencyContainer({
				logger: console,

				store: {
					lookup: z => {},
					save: z => {}
				}
			})
		}
	})

	describe('action', function() {
		it('works', function() {
			return ping.action(event);
		})
	})
})