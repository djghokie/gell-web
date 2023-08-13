const assert = require('assert');
const _ = require('lodash');

const materialize = require('gell/state/materialize');

const endLoginAll = require('./logout-all');
const login = require('../domain/login');

/**
 * Creates a LOGIN session as a side effect (usually of authentication)
 * 
 * WIP: debatable whether or not the LOGIN and BROWSER sessions should share the same id
 * 	- technically two different sessions
 * 		- BRWOSER session is initiated before login in most applications
 * 	- in most cases there would only be one LOGIN session per BROWSER session
 * 	- logging out typically ends both the BROWSER and LOGIN sessions
 * 	- this could be revisited in the future
 * 
 * @param {*} event 
 * @returns 
 */
exports.effect = async function(event) {
	assert(event, 'event is required');
	
	const { user, session, deps } = event;
	
	assert(user, 'no user associated with event');
	assert(session, 'no session associated with event');
	assert(deps, 'no dependencies associated with event');

	const { sessionStore } = await deps.resolve('sessionStore');

	const { id: userId, userName } = user.snapshot();

	/**
	 * WIP: flag to end all active login sessions
	 * 	- is this really needed for most apps?
	 * 	- instead of a flag, use an $active stream as optional dependency
	 * 
	 * UPDATE:
	 * 	- this should be enforced by a "login authority"
	 * 	- see cardinality concept in README for more
	 */
	const endActive = _.get(event, 'params.endActive');
	if (endActive) await endLoginAll.effect({ deps });

	// WIP: delegate to a login authority
	const login_ = login.materialize({
		id: session.get('id'),
		userId,
		userName,
		persona: session.get('primaryRole'),
		activeTs: Date.now()
	});

	// allow additional attributes to be set
	const context = _.get(event, 'params.context');
	if (context) materialize.all(context, login_);

	await sessionStore.save(login_);

	return login_;
}
