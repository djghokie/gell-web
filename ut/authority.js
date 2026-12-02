const { default: State } = require('gell-state');

const browser = require('../domain/browser');

/**
 * Mock up the BROWSER session authority
 */
function* sessionAuthority() {
	let args = yield new State();

	while (true) {
		const { token } = args;

		const browser_ = browser.materialize({
			userId: 'test'
		});

		if (token.status === 'EXPIRED') {
			browser_.set('isNew', true, 'server');
			browser_.set('roles', ['anonymous']);
		}

		args = yield browser_;
	}
}

module.exports = {
	sessionAuthority
}
