const assert = require('assert');

const browser = require('../../domain/browser');

describe('browser domain', function() {
	describe('materialize', function() {
		it('default attributes', function() {
			const browser_ = browser.materialize();

			const browser$ = browser_.snapshot();

			assert.strictEqual(browser$.realm, 'WEB');
			assert.strictEqual(browser$.type, 'WEB#BROWSER');
		})
	})
})