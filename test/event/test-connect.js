const assert = require('assert');

const { DependencyContainer } = require('gell');

const connect = require('../../../web/event/connect');

describe('connect events', function() {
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

	describe('initiate', function() {
		it('works', function() {
			return connect.initiate(event);
		})
	})
})