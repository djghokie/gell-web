const assert = require('assert');
const _ = require('lodash');

const role = require('../../domain/role');

/**
 * WIP: should validate roleId is defined in role catalog
 */
exports.__metadata = {
    name: 'role.unassign',
    description: 'unassigns a role to a user',
    triggers: {
        effect: {},
        action: {
            params: {
                userId: 'uuid',
                roleId: 'string',
            },
            transaction: 'JOIN'
        }
    }
}

exports.effect = async function(event) {
    const { context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="role.unassign")');

    throw new Error('NYI');
}

exports.action = async function(event) {
    const { params={}, context={}, deps } = event;

    const { logger, store } = deps.resolve('logger', 'store');

    logger.info('executing action (name="role.unassign")');

    const { userId, roleId } = params;
    const { $txn } = context;
 
    const assigned$ = await store.drain('roles.user', { userId });
    const existing$ = assigned$.find(role$ => role$.roleId === roleId);
    if (existing$) {
        var role_ = role.materialize(existing$);

        if (!existing$.enabled) return role_;
        role_.set('enabled', false);
        role_.set('updatedTs', Date.now());
        
        $txn.next({ operation: 'put', item: role_ })
        
        return role_;
    }

    throw new Error(`role (id=${roleId}) not assigned to user (id=${userId})`);
}
