const assert = require('assert');
const EventEmitter = require('events');
const njwt = require('njwt');
const { v4: uuid } = require('uuid');

const { default: State } = require('gell-state');

const { BrowserSession } = require('../domain/browser');

/**
 * Authority issuing JWT based sessions
 * 	- allows for client side session persistence
 * 	- session validation through JWT verification
 * 
 * NOTES
 * 	- decision was made to keep user state separate from session state
 * 		- don't derive session state from user state
 * 		- keeps the implementation cleaner
 * 
 * WIP
 * 	- i think this should be in gell-actor?
 * 		- UPDATE: this should be in gell-jwt
 * 	- session creation could be broken out into a factory
 * 	- should create TokenSession as opposed to BrowserSession
 * 
 * @param {*} token 
 * @returns 
 */
module.exports = function* authority(issuer) {
	assert(issuer, 'issuer is required');

	const state = new State();

	const conf = new State();
	conf.set('issuer', issuer);

	const events = new EventEmitter();

	let args = yield { state, conf, events };

	while (true) {
		let { token, options } = args || {};

		let session = new BrowserSession();
		session.set('primaryRole', z => {
			let roles = session.snapshotAttribute('roles');

			if (roles) return typeof roles === 'string' ? roles : roles[0];
		});
		session.set('isAuthenticated', z => session.snapshotAttribute('primaryRole') !== 'anonymous', 'server');
		session.set('iss', issuer.id, 'claims');
		session.set('sub', z => session.snapshotAttribute('userId'), 'claims');
		session.set('sid', z => session.snapshotAttribute('id'), 'claims');

		/**
		 * WIP
		 * 	- this would be a lot easier with better gell support
		 * 		- encode
		 * 		- partials
		 * 		- etc
		 * 	- or perhaps this should be done by the cookie authority
		 * 		- with attributes passed in
		 */
		session.set(
			'token',
			z => {
				let claims = session.snapshotPartial(['iss', 'sub', 'sid', 'exp', 'roles'], 'claims');

				let token = njwt.create(claims, issuer.signingKey);
				token.setExpiration(claims.exp * 1000);
	
				// TODO: should derive the claims from the JWT?
				// session.set('token', token, 'jwt');
		
				return token.compact();
			},
			'jwtEncoded'
		);
	
		/**
		 * Associate the user with the session; changes must be persisted
		 * 
		 * @deprecated - use authorize event
		 */
		session.assume = user => {
			const { id, roles } = user.snapshotPartial(['id', 'roles']);

			session.set('userId', id);
			session.set('roles', roles);

			// TODO: check for changing roles and set isModified if so
		}

		if (token) {
			try {
				let jwt = njwt.verify(token, issuer.signingKey);

				session.set('id', jwt.body.sid);
				session.set('userId', jwt.body.sub);
				session.set('isNew', false, 'server');
				session.set('jti', jwt.body.jti, 'claims');
				session.set('iat', jwt.body.iat, 'claims');
				session.set('exp', jwt.body.exp, 'claims');
				session.set('roles', jwt.body.roles);
				session.set('expires', new Date(jwt.body.exp * 1000).toLocaleString());

				args = yield session;

				continue;
			} catch (e) {
				// probably jwt expired; TODO: fire event instead
				console.debug(e);
			}
		}
	
		session.set('id', uuid());
		session.set('isNew', true, 'server');
		session.set('roles', ['anonymous']);

		let expirationTs = Math.round((Date.now() + (1000 * 60 * 60 * 24 * 7)) / 1000);   // 1 week; TODO: get from options
		session.set('exp', expirationTs, 'claims');  // exp has to be in seconds past the epoch

		events.emit('newSession', session);
	
		args = yield session;
	}
}