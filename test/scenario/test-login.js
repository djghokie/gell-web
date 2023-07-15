const assert = require('assert');

const { init } = require('gell/future');

const loginScenario = require('../../scenario/login');

describe('login scenario', function() {
	it('login and logout', async function() {
		const [$login] = init(loginScenario([].values(), this.deps));

		let login_, login$;

		login_ = await $login.next().value;
		login$ = login_.snapshot();
		assert.strictEqual(login$.type, 'WEB#LOGIN');
		assert(login$.initiatedTs);
		assert(!login$.endedTs);

		login_ = await $login.next().value;
		login$ = login_.snapshot();
		assert.strictEqual(login$.type, 'WEB#LOGIN');
		assert(login$.initiatedTs);
		assert(login$.endedTs);
	})
})