const assert = require('assert');
const _ = require('lodash');

const materialize = require('gell/state/materialize');

const endLoginAll = require('./logout-all');
const login = require('../domain/login');

/**
 * Creates a LOGIN session as a side effect (usually of authentication)
 * 
 * WIP: why is BROWSER session needed here?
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
	const endActive = _.get(event, 'source.params.endActive');
	if (endActive) await endLoginAll.effect({ deps });

	/**
	 * WIP: not sure what attributes actually need to be captured here
	 * 	- also, this should delegate to a login authority
	 */
	const login_ = login.materialize({
		userId,
		userName
		// id: session.get('id'),
		// userId: session.get('userId'),
		// userName,
		// persona: session.get('primaryRole')
	});

	// allow additional attributes to be set
	const context = _.get(event, 'source.params.context');
	if (context) materialize.all(context, login_);

	await sessionStore.save(login_);

	return login_;
}
