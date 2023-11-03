const assert = require('assert');
const _ = require('lodash');

const validate = require('gell-session/validate');

const user = require('gell-web/domain/user');

/**
 * Add a new user
 * 
 * WIP
 * 	- combine with gell-web
 * 	- should probably be invite
 * 
 * @param {*} event 
 */
exports.action = async function(event) {
	validate.basic(event);
}

exports.seed = async function(event) {
	validate.basic(event);

	const { deps } = event;
	const store = deps.resolveSingle('store');

	const externalId = _.get(event, 'params.externalId');
	assert(externalId, 'externalId (i.e. email) is required');

	const roles = _.get(event, 'params.roles');
	assert(_.isArray(roles) && roles.length > 0, 'must seed with at least one role');

	const org_ = _.get(event, 'context.org_');
	assert(org_, 'parent org_ must be passed through context');

	const org$ = org_.project('association');
	assert(org$, 'org State must define an "association" projection');
	assert(_.isString(org$.id), 'org association projection must include "id" attribute');

	const user_ = user.materialize({
		externalId,
		parentId: org$.id,
		org: org$,
		roles,
		status: 'INVITED',
		activeTs: Date.now(),  // WIP: is this right?  probably only set after activation
	});

	const additionalAttributes = _.get(event, 'params.additionalAttributes') || {};
	Object.keys(additionalAttributes).forEach(k => {
		user_.set(k, additionalAttributes[k]);
	})

	await store.save(user_);

	return user_;
}
