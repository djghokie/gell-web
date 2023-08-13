/**
 * LOGIN sessions represent user logging in
 */

const session = require('gell-session/domain/session');

/**
 * Materialize LOGIN session State
 * 
 * @param {*} login$ 
 * @returns 
 */
function materialize(login$={}) {
	const session_ = session.materialize(login$);
	session_.set('realm', 'WEB');
	session_.set('type', 'WEB#LOGIN');
	session_.set('persona', login$.persona);
	session_.set('activeTs', login$.activeTs);

	return session_;
}

module.exports = {
	materialize
}
