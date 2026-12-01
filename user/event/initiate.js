const assert = require('assert');
const _ = require('lodash');

const guest = require('../../domain/guest');

exports.__metadata = {
	name: 'guest.initiate',
	description: 'initiates a new guest USER session',
	triggers: {
		effect: {
			transaction: 'JOIN'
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
