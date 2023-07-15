/**
 * Represents a user of a web application, distinguished from a person or identity
 */

const session = require("gell-session/domain/session");

class User extends session.Session {

	get roles() {
		return this.get('roles');
	}

}

function materialize(user$={}, _user) {
	const user = _user || session.materialize(user$, User);
	user.set('realm', 'WEB');
	user.set('type', 'WEB#USER');
	user.set('userName', user$.userName);  // NOTE: a combination of email and/or userName may uniquely identify user
	user.set('roles', user$.roles);  // WIP: roles may someday be a separate domain (session)
	user.set('email', user$.email);

	return user;
}

module.exports = {
	User,
	materialize
}