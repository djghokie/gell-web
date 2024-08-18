const assert = require('assert');
const _ = require('lodash');

const lookup = require('gell-session/snapshot/lookup');

const websocket = require('../domain/websocket');

exports.__metadata = {
    name: 'websocket.revoke',
    description: '"websocket.revoke" event',
    triggers: {
        effect: {
            context: {
                websocket_: 'state',
                transaction: 'JOIN'
            }
        },
        action: {
            params: {
                websocketId: 'uuid'
            },
            transaction: 'JOIN'
        }
    }
}

/**
 * WIP: i think we want to allow non active sessions to be revoked
 *  - supports concurrency strategy
 * 
 * @param {*} websocket_ 
 * @param {*} $txn 
 * @returns 
 */
async function doRevoke(websocket_, $txn) {
    const { activeTs, endedTs } = websocket_.snapshotPartial(['activeTs', 'endedTs']);

    if (endedTs) return;

    websocket_.remove('activeTs');
    websocket_.set('status', 'REVOKED');
    websocket_.set('updatedTs', Date.now());

	// $txn.next({ name: 'websocket.authorize' });
	$txn.next({ operation: 'put', item: websocket_ });
}

exports.effect = async function(event) {
    const { context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="websocket.revoke")');

    const { websocket_ } = context;

    await doRevoke(websocket_, context.$txn);

    return websocket_;
}

exports.action = async function(event) {
    const { params={}, context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing action (name="websocket.revoke")');

	const { websocketId: id } = params;

    const websocket_ = await lookup.effect({
        params: {
            key: {
                id,
                type: websocket.TYPE   
            },
            failIfNotFound: true,
            materialize: true
        },
        context: {
            materializeF: websocket.materialize
        },
        deps
    });

    await doRevoke(websocket_, context.$txn);

    return websocket_;
}
