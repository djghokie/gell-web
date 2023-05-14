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
	user.set('email', user$.email);
	user.set('type', user$.type);
	user.set('roles', user$.roles);

	return user;
}

module.exports = {
	User,
	materialize
}