const assert = require('assert');
const _ = require('lodash');
const keys = require('when/keys');

const lookup = require('gell-session/snapshot/lookup');

const user = require('../../domain/user');

/**
 * Returns user detail information
 * 
 * WIP: this was directly copied from ei-ui/lib/api/member
 * 	- used to provide recent activity data
 * 
 * WIP: need to perform authorization
 * 	- not just by role (nodeadmin, operator, etc)
 * 	- allow access to own data
 * 	- allow access to node hierarchy descendants
 */
const __metadata = {
    name: 'user',
    description: '"user" event',
    triggers: {
        effect: {},
        api: {
			roles: ['operations', 'node-admin']
        }
    }
}
exports.__metadata = __metadata;

exports.effect = async function(event) {
    const { context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="user")');

    throw new Error('NYI');
}

exports.api = async function(event) {
	const { caller, params={}, deps } = event;
	const { userId, primaryRole } = caller.snapshot();
	const id = params.id || userId;

	const { logger, orgStore, sessionStore } = deps.resolve('logger', 'sessionStore');

    logger.info(`executing api (name="user") as role (name=${primaryRole})`);

	if (userId !== id) {
		if (!__metadata.triggers.api.roles.find(r => r === primaryRole)) {
			const e = new Error(`unauthorized (role=${primaryRole})`);
			e.status = 403;
			throw e;
		}
	}

	const user$ = await lookup.effect({
        params: {
            key: {
                type: user.TYPE,
                id
            },
            failIfNotFound: true
        },
        deps
    });
    
    /**
     * WIP: associate the org node with the user
    const node$ = await orgStore.lookup({ id: user$.parentId });
    user$.node = node$;
    */

    const associations = await keys.all({
        roles: sessionStore.drain('roles.user', { userId: user$.id }),
        activeSessions: sessionStore.drain('sessions.active.user', { userId: user$.id })
    });

    user$.roles = associations.roles;
    user$.activeSessions = _.keyBy(associations.activeSessions, s => s.type);

    return user.materialize(user$);
}
