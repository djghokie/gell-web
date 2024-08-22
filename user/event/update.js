const assert = require('assert');
const _ = require('lodash');

const lookup = require('gell-session/snapshot/lookup');
const update = require('gell-session/event/update');

const user = require('../../domain/user');

exports.__metadata = {
	name: 'session.update',
	description: '"session.update" event',
	triggers: {
		effect: {},
		action: {
			params: {
				id: 'uuid',
				attribute: 'string',
				value: 'any'
			},
			transaction: 'JOIN'
		}
	}
}

exports.effect = async function(event) {
	const { context={}, deps } = event;

	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="session.update")');

	throw new Error('NYI');
}

/**
 * WIP: should use generic session update event
 * 
 * @param {*} event 
 * @returns 
 */
exports.action = async function(event) {
	const { params={}, context={}, deps } = event;

	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="session.update")');

	const { id, attribute, value } = params;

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
		deps: event.deps
	});

	return update.effect({
		params: { attribute, value },
		context: {
			session_: user_,
			$txn: context.$txn
		},
		deps: event.deps
	});
}
