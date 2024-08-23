const assert = require('assert');
const _ = require('lodash');

const lookup = require('gell-session/snapshot/lookup');
const identity = require('../../identity/domain/identity');

exports.__metadata = {
    name: 'google.authenticate',
    description: 'returns a WEB#IDENTITY by authenticating an OAuth ID token',
    triggers: {
        effect: {
            params: {
                idToken: 'string',
                audience: 'complex',  // could be single value or array
            },
        },
        action: {}
    }
}

exports.effect = async function(event) {
    const { params={}, deps } = event;

    const { logger, oauthClient } = deps.resolve('logger', 'oauthClient');

    logger.info('executing action (name="google.authenticate")');

	const { idToken, audience } = params;

    const ticket = await oauthClient.verifyIdToken({
        idToken,
        audience
    });

    const payload = ticket.getPayload();
    const { sub: id, name, email } = payload;

    /**
     * WIP: at this point, we could update the WEB#IDENTITY with any information in the payload
     */

    // identity_.set('id', id);
    // identity_.set('name', name);
    // identity_.set('email', email);

    return lookup.effect({
        params: {
            key: {
                type: identity.TYPE,
                id: email
            },
            failIfNotFound: true,
            materialize: true,
        },
        context: {
            materializeF: identity.materialize
        },
        deps
    });
}

/**
 * WIP: action could actually pull out idToken from http request, etc
 * 
 * @param {*} event 
 */
exports.action = async function(event) {
    const { params={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing action (name="name")');
    
    throw new Error('NYI');
}