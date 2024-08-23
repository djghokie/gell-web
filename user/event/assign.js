const assert = require('assert');
const _ = require('lodash');

const activate = require('gell-session/event/activate');

const role = require('../../domain/role');

/**
 * NOTE: original "activeTs" attribute/"activate" event was being used to enable/disable role
 *  - breaks convention of single active session of specific type per user
 *  - user.activeSessions is a map; does not support multiple roles
 *  - isn't really a "session" anyways
 *  - in its place, "enabled" flag will be used
 * 
 * WIP: should validate roleId is defined in role catalog
 */
exports.__metadata = {
    name: 'role.assign',
    description: 'assigns a role to a user',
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

    logger.info('executing effect (name="role.assign")');

    throw new Error('NYI');
}

exports.action = async function(event) {
    const { params={}, context={}, deps } = event;

    const { logger, store } = deps.resolve('logger', 'store');

    logger.info('executing action (name="role.assign")');

    const { userId, roleId } = params;
    const { $txn } = context;
 
    const assigned$ = await store.drain('roles.user', { userId });
    const existing$ = assigned$.find(role$ => role$.roleId === roleId);
    if (existing$) {
        var role_ = role.materialize(existing$);

        if (existing$.enabled) return role_;
    }
    else {
        var role_ = role.materialize({
            roleId,
            userId
        });
    }

    role_.set('enabled', true);
    role_.set('updatedTs', Date.now());

    $txn.next({ operation: 'put', item: role_ })

    return role_;
}
