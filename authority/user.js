const { State } = require('gell');

const { materialize } = require('../domain/user');

/**
 * WIP: idea here is that you have some authority that can create new users
 * 	- what does this mean in the context of genesis
 * 		- i think only needed for google login
 * 			- create user on the fly
 * 	- this should be using a "User" State
 * 	- events
 * 		- add/create
 * 		- suspend
 * 	- this isn't really a "gell-http" thing
 * 		- i think originally meant for gell-actor
 *  - should combine user index and user authority
 * 		- default role
 * 	- this is really implementing a "strategy" for how users are created in the system
 */
module.exports = function* userAuthority() {
	let config = new State();

	yield config;
	
	while (true) yield materialize({ roles: ['anonymous'] });
}
