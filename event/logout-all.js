const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');
const drain = require('gell-aws-dynamodb/stream/drain');

const logout = require('./logout');

function* logoutSink(deps) {
	let key$ = yield;

	async function doLogout(key$) {
		try {
			const logoutEvent = {
				deps,
				source: {
					params: {
						sessionKey: key$
					}
				}
			}

			await logout.effect(logoutEvent);
		} catch (e) {
			console.error(e);
		}
	}

	while (true) {
		key$ = yield doLogout(key$);
	}
}

exports.effect = async function(event) {
	assert(event, 'event is required');
	
	const { deps, $active } = event;
	assert(deps, 'deps is required');
	assert($active, '$active stream is required');

	await drain($active, logoutSink(deps));
	
	// const key = _.get(event, 'source.params.sessionKey');
	// assert(key, 'session key is required');

	/*
	const { sessionStore } = await deps.resolve('sessionStore');

	const login$ = await sessionStore.lookup(key);

	if (login$) {
		const login_ = login.materialize(login);

		const endedTs = Date.now();
	
		login_.set('endedTs', endedTs);

		const updates_ = new State();
		Object.keys(key).forEach(k => updates_.set(k, key[k], "key"));
		updates_.set('updatedTs', endedTs, 'put');
		updates_.set('endedTs', endedTs, 'put');
		updates_.set('activeTs', true, 'delete');
	
		await sessionStore.update(updates_);
	
		return login_;
	}

	assert.fail(`no LOGIN session (key=${JSON.stringify(key)}) found`);
	// const sessions = await sessionStore.active({ type: 'LOGIN', userId });

	// await Promise.all(sessions.map(s => end(materialize(s), deps)));
	*/
}