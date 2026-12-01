const assert = require('assert');

const browser = require('../../domain/browser');

describe('browser domain', function() {
	describe('model', function() {
		it('is named by its type', function() {
			assert.strictEqual(browser.model.name, browser.TYPE);
		})
	})

	describe('materialize', function() {
		it('default attributes', function() {
			const browser$ = browser.materialize().snapshot();

			assert.strictEqual(browser$.type, 'WEB#BROWSER');
		})

		it('retains role and tenant', function() {
			const browser$ = browser.materialize({ role: 'admin', tenantId: 'ACME' }).snapshot();

			assert.strictEqual(browser$.role, 'admin');
			assert.strictEqual(browser$.tenantId, 'ACME');
		})

		it('is a BrowserSession', function() {
			assert(browser.materialize() instanceof browser.BrowserSession);
		})

		it('tracks isNew and isAuthenticated from the server perspective', function() {
			const browser_ = browser.materialize({ isNew: true, isAuthenticated: true });

			assert.strictEqual(browser_.isNew, true);
			assert.strictEqual(browser_.snapshotAttribute('isAuthenticated', 'server'), true);
		})
	})
})
