const { v4: uuid } = require('uuid');

const { default: State } = require('gell-state');

const browser = require('../domain/browser');

module.exports = function* sessionAuthority() {
	let args = yield new State();

	while (true) {
		const browser_ = browser.materialize({
			userId: uuid(),
			roles: ['anonymous']
		});

		args = yield browser_;
	}
}
