const assert = require('assert');

const { State } = require("gell");

const user = require('./snapshot/user');

module.exports = function* userIndex(deps) {
	async function lookupUser(userId) {
		return user.effect({
			params: {
				id: userId
			},
			deps
		});
	}

	const config = new State();

	let key = yield config;
	
	while (true) {
		const { id } = key;

		key = yield id ? lookupUser(id) : undefined;
	}
}