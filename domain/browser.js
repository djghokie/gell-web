const { Session, materialize: common } = require('gell-session/domain/session');

class BrowserSession extends Session {

	constructor() {
		super();

		this.set('isAuthenticated', false, 'server');
	}

	get isNew() {
		return this.get('isNew', 'server');
	}
	
}

function materialize(session$={}) {
	const session = common(session$);
	session.set('realm', 'WEB');
	session.set('type', 'WEB#BROWSER');
	session.set('isNew', session$.isNew, 'server');
	session.set('isAuthenticated', session$.isAuthenticated, 'server');

	return session;
}

module.exports = {
	BrowserSession,

	materialize
}
