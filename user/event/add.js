const assert = require('assert');
const _ = require('lodash');

const activate = require('gell-session/event/activate');

const user = require('../../domain/user');

/**
 * WIP: unclear exactly how this fits in with other events
 *  - for now, just used to explicitly add a user to a application or ecosystem
 *  - user should be associated with an identity
 *  - user per application?
 */
exports.__metadata = {
    name: 'user.add',
    description: '"user.add" event',
    triggers: {
        effect: {
            transaction: 'JOIN'
        },
        action: {
            transaction: 'JOIN'
        }
    }
}

/**
 * WIP: use gell-session/event/initiate here?
 */
async function doAdd($txn, deps) {
    const user_ = user.materialize();

    await activate.effect({
        context: {
            session_: user_
        },
        deps
    });

    $txn.next({ operation: 'put', item: user_ });
    
    return user_;
}

exports.effect = async function(event) {
    const { context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="user.add")');

    throw new Error('NYI');
}

exports.action = async function(event) {
    const { context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing action (name="user.add")');

    return doAdd(context.$txn, deps);
}