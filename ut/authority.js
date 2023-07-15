const { State } = require('gell');

const browser = require('../domain/browser');

/**
 * Mock up the BROWSER session authority
 */
function* sessionAuthority() {
	let args = yield new State();

	while (true) {
		const { token } = args;

		let session = browser.materialize({
			userId: 'test'
		});

		if (token.status === 'EXPIRED') {
			session.set('isNew', true, 'server');
			session.set('roles', ['anonymous']);
		}

		args = yield session;
	}
}

module.exports = {
	sessionAuthority
}