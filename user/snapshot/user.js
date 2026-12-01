const assert = require('assert');
const _ = require('lodash');

const lookup = require('gell-session/snapshot/lookup');

const user = require('../../domain/user');

const ROLES = ['operations', 'node-admin'];

exports.__metadata = {
	name: 'user',
	description: 'returns USER detail, including roles and active sessions',
	triggers: {
		effect: {
			params: {
				id: 'string'
			}
		},
		api: {
			params: {
				id: {
					type: 'string',
					optional: true
				}
			}
		}
	}
}

async function doLookup(id, deps) {
	const { store } = deps.resolve('store');

	const user$ = await lookup.effect({
		params: {
			key: {
				type: user.TYPE,
				id
			}
		},
		deps
	});

	if (!user$) return;

	const [roles$, activeSessions$] = await Promise.all([
		store.drain('roles.user', { userId: user$.id }),
		store.drain('sessions.active.user', { userId: user$.id })
	]);

	return user.materialize({
		...user$,
		roles: roles$.map(r => r.roleId),
		activeSessions: _.keyBy(activeSessions$, s => s.type)
	});
}

function authorize(caller, id) {
	const { userId, primaryRole } = caller.snapshotPartial(['userId', 'primaryRole']);

	if (userId === id || ROLES.includes(primaryRole)) return;

	throw Object.assign(new Error(`unauthorized (role=${primaryRole})`), { status: 403 });
}

exports.effect = async function({ params={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing effect (name="user")');

	return doLookup(params.id, deps);
}

exports.api = async function({ caller, params={}, deps }) {
	const { logger } = deps.resolve('logger');

	logger.info('executing api (name="user")');

	const id = params.id || caller.snapshotAttribute('userId');

	authorize(caller, id);

	return doLookup(id, deps);
}
