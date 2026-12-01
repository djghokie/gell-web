const assert = require('assert');
const _ = require('lodash');

exports.__metadata = {
	name: 'identity.authenticate',
	description: 'authenticates an identity by user name and password',
	triggers: {
		effect: {
			params: {
				userName: 'string',
				password: 'string'
			}
		}
	}
}

async function doAuthenticate(id, password, deps) {
	const { logger, $idm } = deps.resolve('logger', '$idm');

	logger.info(`authenticating identity (id=${id})`);

	const identity_ = await $idm.next({ id, password }).value;
	assert(identity_, 'invalid credentials');

	return identity_;
}

exports.effect = async function({ params={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="identity.authenticate")');

	const { userName, password } = params;

	return doAuthenticate(userName, password, deps);
}
