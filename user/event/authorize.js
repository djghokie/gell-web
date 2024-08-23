const assert = require('assert');
const _ = require('lodash');

exports.__metadata = {
    name: 'browser.authorize',
    description: '"browser.authorize" event',
    triggers: {
        effect: {},
        action: {}
    }
}

/**
 * Authorize a BROWSER session by associating an application USER
 * 
 * WIP:
 *  - this is in the wrong location
 * 	- could eventually be a general authorize session event
 * 
 * WIP: this should probably take in WEB#IDENTITY instead of userId
 * 	- can do this once username/password authentication is done with identities
 * 
 * @param {*} event 
 */
exports.effect = async function(event) {
	const { params={}, context={}, deps } = event;

	const { logger, $userIndex } = deps.resolve('logger', '$userIndex');

    logger.info('executing effect (name="browser.authorize")');

	const { userId } = params;
	assert(userId, 'userId is required');

	const user_ = await $userIndex.next({ id: userId }).value;
	assert(user_, `user (id=${userId}) not found`);

	// user.set('identity', identity_);

	const { browser_ } = context;
	
	// TODO: check for changing roles and set isModified if so
	browser_.set('userId', userId);
	browser_.set('roles', user_.get('roles'));

	return user_;
}
