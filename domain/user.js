/**
 * Represents a user of a web application, distinguished from a person or identity
 */

const session = require("gell-session/domain/session");

const TYPE = "WEB#USER";

function materialize(user$={}, existing_) {
	const user_ = existing_ || session.materialize(user$);
	user_.set('realm', 'WEB');
	user_.set('type', user$.type || TYPE);
	user_.set('userName', user$.userName);  // NOTE: a combination of email and/or userName may uniquely identify user
	user_.set('roles', user$.roles);  // WIP: roles may someday be a separate domain (session)
	user_.set('email', user$.email);

	user_.set('externalId', user$.externalId);
	user_.set('org', user$.org);

	return user_;
}

module.exports = {
	TYPE,
	materialize
}
