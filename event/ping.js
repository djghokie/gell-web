const { default: State } = require('gell-state');

const websocket = require('../domain/websocket');

exports.__metadata = {
	name: 'websocket.ping',
	description: 'returns server time for a WEBSOCKET connection',
	triggers: {
		action: {
			params: {
				connectionId: {
					type: 'string',
					optional: true
				}
			}
		}
	}
}

exports.action = async function({ params={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="websocket.ping")');

	const { connectionId } = params;

	const ping_ = new State();
	ping_.set('serverTime', Date.now());
	ping_.set('session', websocket.materialize({ id: connectionId }));

	return ping_;
}
