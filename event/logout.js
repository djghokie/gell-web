const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

const login = require('../domain/login')

exports.effect = async function(event) {
	assert(event, 'event is required');
	
	const { deps } = event;
	assert(deps, 'deps is required');
	
	const key = _.get(event, 'params.sessionKey');
	assert(key, 'session key is required');

	const { logger, sessionStore } = await deps.resolve('logger', 'sessionStore');

	const login$ = await sessionStore.lookup(key);

	if (login$) {
		const login_ = login.materialize(login$);

		const endedTs = Date.now();
	
		login_.set('endedTs', endedTs);
		login_.remove('activeTs');

		const updates_ = new State();
		Object.keys(key).forEach(k => updates_.set(k, key[k], "key"));
		updates_.set('updatedTs', endedTs, 'put');
		updates_.set('endedTs', endedTs, 'put');
		updates_.set('activeTs', true, 'delete');
		updates_.set('ttl', _.get(event, 'params.ttl'), 'put');
	
		await sessionStore.update(updates_);
	
		return login_;
	}

	logger.warn(`no LOGIN session (key=${JSON.stringify(key)}) found`);
}
