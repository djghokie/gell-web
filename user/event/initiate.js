const assert = require('assert');
const _ = require('lodash');

const guest = require('../../domain/guest');

/**
 * WIP: unclear exactly how this fits in with other events
 *  - this is being used for on the fly "guest" user creation
 */
exports.__metadata = {
    name: 'guest.initiate',
    description: 'initiates a new USER session',
    triggers: {
        effect: {
            transaction: 'JOIN'
        },
        action: {
            transaction: 'NEW'
        }
    }
}

exports.effect = async function({ params={}, context={}, deps }) {
    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="guest.initiate")');

    const guest_ = guest.materialize();

    context.$txn.next({ operation: 'put', item: guest_ });

    return guest_;
}

exports.action = async function({ params={}, deps }) {
    const { logger } = deps.resolve('logger');

    logger.info('executing action (name="guest.initiate")');

    throw new Error('NYI');
}
