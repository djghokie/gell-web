const assert = require('assert');
const _ = require('lodash');

const { DependencyContainer, State } = require('gell');

const login = require('../../event/login');

const user = require('../../domain/user');

const sessionStore = {
	active: async z => {
		return [];
	},

	save: async z => {

	}
}

describe('login events', function() {
	let event;

	beforeEach(function() {
		// WIP: should create these sessions with events

		const session = new State();
		session.set('primaryRole', 'admin');

		event = {
			user: user.materialize({
				userName: 'dan'
			}),
			session,
			deps: new DependencyContainer({
				logger: console,

				sessionStore
			})
		}
	})

	describe('sideEffect', function() {
		it('returns LOGIN session', async function() {
			const login_ = await login.sideEffect(event);

			assert(login_);

			const login$ = login_.snapshot();

			assert(login$.id);
			assert.strictEqual(login$.type, 'LOGIN');
			assert.strictEqual(login$.userName, 'dan');
			assert.strictEqual(login$.persona, 'admin');
		})

		it('ends any active login sessions');

		it('supports additional context attributes', async function() {
			_.set(event, 'source.params.context', { org: 'acme' });

			const login_ = await login.sideEffect(event);

			const login$ = login_.snapshot();

			assert.strictEqual(login$.org, 'acme');
		})
	})
})