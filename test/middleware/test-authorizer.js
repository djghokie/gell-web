const assert = require('assert');

const { DependencyContainer } = require('gell');
const { init } = require('gell/future');

const apiAuthorizer = require('../..//middlware/authorizer');

const browser = require('../../domain/browser');

function* sessionAuthority() {
	yield;

	while (true) yield;
}

function* userIndex() {
	yield;

	while (true) yield;
}

describe('api authorizer', function() {
	let context, $authorizer;

	beforeEach(function() {
		context = {
			deps: new DependencyContainer({
				$sessionAuthority: sessionAuthority(),
				$userIndex: userIndex(),
			}),

			req: {
				headers: ''
			},

			session: browser.materialize()
		}
	})
	
	beforeEach(function() {
		[$authorizer] = init(apiAuthorizer(['admin']));
	})

	it('associates user with context', async function() {
		context.session.set('isAuthenticated', true);
		context.session.set('roles', ['readonly', 'admin']);

		await $authorizer.next(context).value;
	})
})
