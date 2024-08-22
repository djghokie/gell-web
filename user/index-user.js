const assert = require('assert');

const { State } = require("gell");

const lookup = require('gell-session/snapshot/lookup');

const user = require('../domain/user');

module.exports = function* userIndex(deps) {
	const { logger } = deps.resolve('logger');

	async function lookupUser(userId) {
		const user_ = await lookup.effect({
			params: {
				key: {
					type: user.TYPE,
					id: userId
				},
				materialize: true,
			},
			context: {
				materializeF: user.materialize
			},
			deps
		});

		// WIP: look up roles
		// user.set('roles', isAuthorized ? ['driver'] : ['public']);
		user_.set('roles', []);

		return user_;
	}

	const config = new State();

	let key = yield config;
	
	while (true) {
		const { id } = key;

		key = yield id ? lookupUser(id) : undefined;
	}
}