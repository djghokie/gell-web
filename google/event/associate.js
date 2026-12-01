const assert = require('assert');
const _ = require('lodash');

const lookup = require('gell-session/snapshot/lookup');
const activate = require('gell-session/event/activate');

const identity = require('../../identity/domain/identity');
const user = require('../../domain/user');

exports.__metadata = {
	name: 'google.associate',
	description: 'associates a google identity with a user',
	triggers: {
		action: {
			params: {
				id: 'uuid',
				googleId: 'string'
			},
			transaction: 'JOIN'
		}
	}
}

async function doAssociate(id, googleId, $txn, deps) {
	const user_ = await lookup.effect({
		params: {
			key: {
				type: user.TYPE,
				id
			},
			failIfNotFound: true,
			materialize: true
		},
		context: {
			materialize: user.materialize
		},
		deps
	});

	const existing_ = await lookup.effect({
		params: {
			key: {
				type: identity.TYPE,
				id: googleId
			},
			materialize: true
		},
		context: {
			materialize: identity.materialize
		},
		deps
	});

	if (existing_) return existing_;

	const identity_ = identity.materialize({
		id: googleId,
		userId: user_.snapshotAttribute('id')
	});

	await activate.effect({
		context: {
			session_: identity_
		},
		deps
	});

	$txn.next({ operation: 'put', item: identity_ });

	return identity_;
}

exports.action = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="google.associate")');

	const { id, googleId } = params;

	return doAssociate(id, googleId, context.$txn, deps);
}
