const assert = require('assert');
const _ = require('lodash');

const activate = require('gell-session/event/activate');

const websocket = require('../domain/websocket');
const revoke = require('./revoke');

exports.__metadata = {
	name: 'websocket.authorize',
	description: 'associates the BROWSER session user with an existing WEBSOCKET session',
	triggers: {
		effect: {
			params: {
				connectionId: 'string',
				concurrentStrategy: {
					type: 'string',
					optional: true
				}
			},
			context: {
				browser_: 'state'
			},
			transaction: 'JOIN'
		},
		action: {
			params: {
				concurrentStrategy: {
					type: 'string',
					optional: true
				}
			},
			context: {
				connectionId: 'string',
				browser_: 'state'
			},
			transaction: 'JOIN'
		}
	}
}

async function keepExisting(websocket_, existing$, $txn, deps) {
	const { logger } = deps.resolve('logger');

	if (existing$.length === 0) return true;

	logger.warn(`existing websocket session exists (userId=${existing$[0].userId}); multiple browser windows?`);

	await revoke.effect({
		context: {
			websocket_,
			$txn
		},
		deps
	});

	return false;
}

async function revokeActive(existing$, $txn, deps) {
	for (const ws$ of existing$) {
		await revoke.effect({
			context: {
				websocket_: websocket.materialize(ws$),
				$txn
			},
			deps
		});
	}

	return true;
}

async function applyConcurrentStrategy(websocket_, userId, concurrentStrategy, $txn, deps) {
	const { logger, store } = deps.resolve('logger', 'store');

	if (!concurrentStrategy) return true;

	logger.info(`applying websocket concurrency strategy (name=${concurrentStrategy})`);

	const existing$ = await store.drain('sessions.active.user', { type: websocket.TYPE, userId });

	if (concurrentStrategy === 'REVOKE') return revokeActive(existing$, $txn, deps);
	if (concurrentStrategy === 'KEEP_EXISTING') return keepExisting(websocket_, existing$, $txn, deps);

	throw new Error(`concurrent strategy (name=${concurrentStrategy}) not supported`);
}

async function doAuthorize(connectionId, browser_, wsContext, concurrentStrategy, $txn, deps) {
	const { logger, store } = deps.resolve('logger', 'store');

	assert(connectionId, 'connectionId is required');
	assert(browser_, 'browser_ is required');

	logger.info(`authorizing connection (id=${connectionId})`);

	const existing$ = await store.lookup({ type: websocket.TYPE, id: connectionId });
	assert(existing$, `no existing websocket session (connectionId=${connectionId})`);

	const websocket_ = websocket.materialize(existing$);
	websocket_.set('context', wsContext);

	const { userId, user } = browser_.snapshotPartial(['userId', 'user']);
	assert(userId, 'browser session not associated with user');

	const shouldAuthorize = await applyConcurrentStrategy(websocket_, userId, concurrentStrategy, $txn, deps);

	if (shouldAuthorize) {
		websocket_.set('userId', userId);
		websocket_.set('user', user);
		websocket_.set('status', 'AUTHORIZED');
		websocket_.set('updatedTs', Date.now());
		websocket_.remove('ttl');

		await activate.effect({
			context: {
				session_: websocket_
			},
			deps
		});

		$txn.next({ operation: 'put', item: websocket_ });
	}

	return websocket_;
}

exports.effect = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="websocket.authorize")');

	const { connectionId, concurrentStrategy } = params;
	const { browser_, $txn } = context;

	return doAuthorize(connectionId, browser_, params.context, concurrentStrategy, $txn, deps);
}

exports.action = async function({ params={}, context={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing action (name="websocket.authorize")');

	const { concurrentStrategy } = params;
	const { connectionId, browser_, $txn } = context;

	return doAuthorize(connectionId, browser_, params.context, concurrentStrategy, $txn, deps);
}
