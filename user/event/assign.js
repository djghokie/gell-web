const assert = require('assert');
const _ = require('lodash');

exports.__metadata = {
    name: 'role.assign',
    description: '"role.assign" event',
    triggers: {
        effect: {},
        action: {
            params: {
                userId: 'uuid'
            }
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
    const { params={}, deps } = event;

    const { logger, store } = deps.resolve('logger', 'store');

    logger.info('executing action (name="role.assign")');

    const { userId } = params;
 
    const $existing = await store.find('sessions.active.user', { userId });
}
