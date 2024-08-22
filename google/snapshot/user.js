const assert = require('assert');
const _ = require('lodash');

const lookup = require('gell-session/snapshot/lookup');

const identity = require('../../identity/domain/identity');
const user = require('../../domain/user');

exports.__metadata = {
    name: 'google.user',
    description: '"google.user" event',
    triggers: {
        effect: {},
    }
}

/**
 * WIP: lookup user associated with google id
 * 
 * @param {*} event 
 */
exports.effect = async function(event) {
    const { params={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="google.user")');

    const { googleId } = params;

    logger.info(`looking up user associated with Google ID (${googleId})`);

    const identity$ = await lookup.effect({
        params: {
            key: {
                type: identity.TYPE,
                id: googleId
            }
        },
        deps
    });

    if (identity$) {
        const user_ = await lookup.effect({
            params: {
                key: {
                    type: user.TYPE,
                    id: identity$.userId
                },
                materialize: true,
            },
            context: {
                materializeF: user.materialize
            },
            deps
        });

        // WIP: look up roles
        // user.set('roles', isAuthorized ? ['driver'] : ['public']);
        user_.set('roles', []);

        return user_;
    }
    else logger.warn(`unknown Google (id=${googleId})`);

}
