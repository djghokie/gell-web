const assert = require('assert');
const _ = require('lodash');

const session = require('gell-session/domain/session');

/**
 * WIP: working on a generalized action API
 * 	- domain model must be accessed by the action somehow
 * 		- could be through dependency
 * 			- i think this would be a dispatcher
 * 		- this handler could be a future
 * 	- authorization
 * 		- declarative somehow?
 * 		- through realm model?
 * 
 * @param {*} context 
 * @returns 
 */
exports.api = async function(context) {
	assert(context, 'context is required');
	
	const { req, deps } = context;
	assert(req, 'context must include request');
	assert(deps, 'context must include deps');
	
	const { body: source } = req;
	assert(source, 'missing request body; make sure request is POST and body parsed as JSON');

	const { logger, $dispatcher } = deps.resolve('logger', '$dispatcher');

	const { action: actionName } = source;
	// assert(realmName, 'realm is required');
	assert(actionName, 'action parameter (name of action to invoke) is required');

	const inv_ = session.materialize();
	
	const event = {
		deps: context.deps,
		caller: context.session,
		source,
		params: source.params || {}
	}

	/**
	 * WIP: at this point you probably want to "authorize" the action
	 * 	- do this through middleware
	 * 	- options
	 * 		- create anonymous session
	 * 		- dont require session
	 */

	assert(event.caller, `calling session not passed through context`);

	const result = await $dispatcher.next({ name: actionName, event }).value;

	if (_.isError(result)) throw result;

	/**
	 * WIP: what should be returned?
	 * 	- this really describes the inv_ of the action
	 * 	- final State of target Session may not be known
	 * 	- perhaps you return the "target" Session state after event is completed
	*/

	inv_.set('target', result);
	inv_.set('endedTs', Date.now());

	return inv_;
}
