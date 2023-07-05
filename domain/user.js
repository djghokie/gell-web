/**
 * Represents a user of a web application, distinguished from a person or identity
 * 
 * User management is done through the event mechanism including
 * 	- register
 * 	- suspend
 * 	- ...etc
 * 
 * WIP: this should also be a Session eventually
 */

const { v4: uuid } = require('uuid');

const { State } = require("gell")

class User extends State {

	get id() {
		return this.get('id');
	}

	get type() {
		return this.get('type');
	}

	get roles() {
		return this.get('roles');
	}

}

function materialize(user$={}, _user) {
	let user = _user || new User();

	user.set('id', user$.id || uuid());
	user.set('parentId', user$.parentId);
	user.set('userName', user$.userName);  // NOTE: a combination of email and/or userName may uniquely identify user
	user.set('type', user$.type);
	user.set('roles', user$.roles);  // WIP: roles may someday be a separate domain (session)
	user.set('email', user$.email);

	return user;
}

module.exports = {
	User,
	materialize
}