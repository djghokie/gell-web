const assert = require('assert');
const _ = require('lodash');

const lookup = require('gell-session/snapshot/lookup');
const activate = require('gell-session/event/activate');
const update = require('gell-session/event/update');

const identity = require('../../identity/domain/identity');
const user = require('../../domain/user');

exports.__metadata = {
    name: 'google.associate',
    description: 'associate google identity to user',
    triggers: {
        effect: {},
        action: {
            googleId: {
                type: 'email',
                description: 'Google ID (email)'
            },
            transaction: 'JOIN'
        }
    }
}

exports.effect = async function(event) {
    const { context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="google.associate")');

    throw new Error('NYI');
}

/**
 * WIP: this isn't quite right
 *  - would need to dis-associate any existing identities
 * 
 * @param {*} event 
 * @returns 
 */
exports.action = async function(event) {
	const { params={}, context={}, deps } = event;

	const { logger } = deps.resolve('logger');

    logger.info('executing action (name="google.associate")');

	const { id, googleId } = params;

	const user_ = await lookup.effect({
		params: {
			key: {
				id,
				type: user.TYPE
			},
			failIfNotFound: true,
			materialize: true
		},
		context: {
			materializeF: user.materialize
		},
		deps
	});
    
    /**
	return update.effect({
		params: { attribute: 'googleId', value: googleId },
		context: {
			session_: user_,
			$txn: context.$txn
		},
		deps: event.deps
	});
     * 
     */

    const existing$ = await lookup.effect({
		params: {
			key: {
				id,
				type: identity.TYPE
			},
		},
        deps
    });

    if (existing$) return identity.materialize(existing$);

    const userId = user_.snapshotAttribute('id');

    const identity_ = identity.materialize({
        id: googleId,
        userId 
    });
    
    await activate.effect({
        context: {
            session_: identity_
        },
        deps
    });

    context.$txn.next({ operation: 'put', item: identity_ });

    return identity_;
}