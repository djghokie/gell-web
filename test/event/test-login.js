const assert = require('assert');
const _ = require('lodash');

const login = require('../../event/login');
const user = require('../../domain/user');
const browser = require('../../domain/browser');

describe('login events', function() {
	let event, session;

	beforeEach(function() {
		// WIP: should create these sessions with events

		session = browser.materialize();
		session.set('primaryRole', 'admin');

		event = {
			user: user.materialize({
				userName: 'dan'
			}),
			session,
			deps: this.deps
		}
	})

	describe('effect', function() {
		it('returns LOGIN session', async function() {
			const login_ = await login.effect(event);

			assert(login_);

			const login$ = login_.snapshot();

			assert.strictEqual(login$.id, session.id);
			assert.strictEqual(login$.type, 'WEB#LOGIN');
			assert.strictEqual(login$.userName, 'dan');
			assert.strictEqual(login$.persona, 'admin');
			assert(login$.activeTs);
		})

		it('ends any active login sessions');

		it('supports additional context attributes', async function() {
			_.set(event, 'params.context', { org: 'acme' });

			const login_ = await login.effect(event);

			const login$ = login_.snapshot();

			assert.strictEqual(login$.org, 'acme');
		})
	})
})