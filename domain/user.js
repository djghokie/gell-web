const javascript = require('gell-domain/binding/javascript');
const session = require('gell-session/domain/session');

const TYPE = "WEB#USER";

// const format = require('gell/state/format');
// const identity = require('gell-org/identity/attribute');

/**
 * Represents a user of a web application, distinguished from a person or identity
 */
const model = {
	extends: [session.model],

	attributes: {
		type: {
			default: TYPE
		},
		roles: {  // WIP: roles may someday be a separate domain (session)
			type: 'set'
		},
		email: 'email',
		firstName: 'string',
		lastName: 'string',
		// fullName: format('%s, %s', 'lastName', 'firstName'), // WIP: no support yet for actor in gell-domain

		externalId: 'string',
		org: 'complex',

		notes: {
			type: 'text',
			description: 'general notes field'
		},
		suspendReason: 'string',
		activeSessions: 'complex'
	}
}

/*
function materialize(user$={}) {
	const user_ = javascript.materialize(user$, model);

	identity.hashedPassword(user_);

	return user_;
}
*/

module.exports = {
	TYPE,
	model,
	materialize: user$ => javascript.materialize(user$, model)
}
