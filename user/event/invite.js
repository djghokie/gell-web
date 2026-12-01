const assert = require('assert');
const _ = require('lodash');

const user = require('../../domain/user');

exports.__metadata = {
	name: 'user.invite',
	description: 'seeds an INVITED user within an org',
	triggers: {
		seed: {
			params: {
				externalId: 'string',
				roles: 'array',
				additionalAttributes: {
					type: 'object',
					optional: true
				}
			},
			context: {
				org_: 'state'
			}
		}
	}
}

async function doInvite(externalId, roles, additionalAttributes={}, org_, deps) {
	const { store } = deps.resolve('store');

	assert(externalId, 'externalId (i.e. email) is required');
	assert(_.isArray(roles) && roles.length > 0, 'must seed with at least one role');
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
		activeTs: Date.now()
	});

	Object.entries(additionalAttributes).forEach(([k, v]) => user_.set(k, v));

	await store.save(user_);

	return user_;
}

exports.seed = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing seed (name="user.invite")');

	const { externalId, roles, additionalAttributes } = params;

	return doInvite(externalId, roles, additionalAttributes, context.org_, deps);
}
