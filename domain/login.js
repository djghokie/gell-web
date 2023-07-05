/**
 * LOGIN sessions represent user logging in
 */

const assert = require('assert');

const { common } = require('gell-session/integration/materialize');

/**
 * Materialize LOGIN session State
 * 
 * WIP
 * 	- move this out
 * 
 * @param {*} login$ 
 * @returns 
 */
function materialize(login$={}) {
	let session = common(login$);
	session.set('type', 'LOGIN');
	session.set('persona', login$.persona);

	session.set('lastEvent', login$.lastEvent);  // TODO: this should be in common

	return session;
}

module.exports = {
	materialize
}
