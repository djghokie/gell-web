const assert = require('assert');
const _ = require('lodash');

const role = require('../../domain/role');

exports.__metadata = {
	name: 'role.unassign',
	description: 'unassigns a role from a user',
	triggers: {
		action: {
			params: {
				userId: 'uuid',
				roleId: 'string'
			},
			transaction: 'JOIN'
		}
	}
}

async function doUnassign(userId, roleId, $txn, deps) {
	const { logger, store } = deps.resolve('logger', 'store');

	logger.info(`unassigning role (roleId=${roleId}) from user (id=${userId})`);

	const assigned$ = await store.drain('roles.user', { userId });
	const existing$ = assigned$.find(role$ => role$.roleId === roleId);
	if (!existing$) throw new Error(`role (id=${roleId}) not assigned to user (id=${userId})`);

	const role_ = role.materialize(existing$);
	if (!existing$.enabled) return role_;

	role_.set('enabled', false);
	role_.set('updatedTs', Date.now());

	$txn.next({ operation: 'put', item: role_ });

	return role_;
}

exports.action = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="role.unassign")');

	const { userId, roleId } = params;

	return doUnassign(userId, roleId, context.$txn, deps);
}
