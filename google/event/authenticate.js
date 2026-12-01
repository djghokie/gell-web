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
				audience: 'any'
			}
		}
	}
}

async function doAuthenticate(idToken, audience, deps) {
	const { oauthClient } = deps.resolve('oauthClient');

	const ticket = await oauthClient.verifyIdToken({ idToken, audience });
	const { email } = ticket.getPayload();

	return lookup.effect({
		params: {
			key: {
				type: identity.TYPE,
				id: email
			},
			failIfNotFound: true,
			materialize: true
		},
		context: {
			materialize: identity.materialize
		},
		deps
	});
}

exports.effect = async function({ params={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="google.authenticate")');

	const { idToken, audience } = params;

	return doAuthenticate(idToken, audience, deps);
}
