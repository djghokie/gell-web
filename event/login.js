const assert = require('assert');
const _ = require('lodash');

const materialize = require('gell/state/materialize');

const login = require('../domain/login');

const end = require('gell-session/work/end');

/**
 * Creates a LOGIN session as a side effect (usually of authentication)
 * 
 * WIP: sources from both user and (browser) session attributes
 * 	- kinda confusing
 * 	- shares same id as browser session
 * 	- probably should just source from browser session
 * 
 * @param {*} event 
 * @returns 
 */
exports.sideEffect = async function(event) {
	assert(event, 'event is required');
	
	const { user, session, deps } = event;
	
	assert(user, 'no user associated with event');
	assert(session, 'no session associated with event');
	assert(deps, 'no dependencies associated with event');

	const { sessionStore } = await deps.resolve('sessionStore');

	const { id: userId, userName } = user.snapshot();

	/**
	 * WIP: don't allow multiple login sessions
	 * 	- this should be a separate event and side effect
	 */
	let sessions = await sessionStore.active({ type: 'LOGIN', userId });
	await Promise.all(sessions.map(s => end(materialize(s), deps)));

	/**
	 * WIP
	 * 	- this uses the id for the BROWSER session, which may or may not be a great idea
	 * 	- effectively two "participants" in this session
	 * 		- the anonymous user
	 * 		- the authenticated user
	 * 	- this is to allow lookup of login session in other apis
	 * 	- using attribute "persona" as a way to distinguish the type os user logging in
	 * 		- could use user type from org
	 * 		- or could store roles
	 */
	const login_ = login.materialize({
		id: session.get('id'),
		userId: session.get('userId'),
		userName,
		persona: session.get('primaryRole')
	});

	// allow additional attributes to be set
	const context = _.get(event, 'source.params.context');
	if (context) materialize.all(context, login_);

	await sessionStore.save(login_);

	return login_;
}
