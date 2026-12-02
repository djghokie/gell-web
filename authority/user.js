const { default: State } = require('gell-state');

const { materialize } = require('gell-user/domain/user');

/**
 * WIP: idea here is that you have some authority that can create new users
 * 	- implements a "strategy" for how users are created in the system
 * 		- client can provide own implementation
 * 		- would provide default role for new users
 * 	- what does this mean in the context of genesis
 * 		- i think only needed for google login
 * 			- create user on the fly
 */
module.exports = function* userAuthority() {
	let config = new State();

	yield config;
	
	while (true) yield materialize({ roles: ['anonymous'] });
}
