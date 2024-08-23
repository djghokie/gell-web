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

async function doLookup(id, deps) {
	const { store } = deps.resolve('store');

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
        roles: store.drain('roles.user', { userId: user$.id }),
        activeSessions: store.drain('sessions.active.user', { userId: user$.id })
    });

    user$.roles = associations.roles.map(r => r.roleId);
    user$.activeSessions = _.keyBy(associations.activeSessions, s => s.type);

    return user.materialize(user$);
}

exports.effect = async function(event) {
	const { params={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="user")');

    return doLookup(params.id, deps);
}

exports.api = async function(event) {
	const { caller, params={}, deps } = event;
	const { userId, primaryRole } = caller.snapshot();
	const id = params.id || userId;

	const { logger } = deps.resolve('logger');

    logger.info(`executing api (name="user") as role (name=${primaryRole})`);

	if (userId !== id) {
		if (!__metadata.triggers.api.roles.find(r => r === primaryRole)) {
			const e = new Error(`unauthorized (role=${primaryRole})`);
			e.status = 403;
			throw e;
		}
	}

    return doLookup(id, deps);
}
