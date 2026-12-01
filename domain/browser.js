const javascript = require('gell-domain/binding/javascript');
const session = require('gell-session/domain/session');

const TYPE = "WEB#BROWSER";

const model = {
	name: TYPE,
	extends: [session.model],

	attributes: {
		type: {
			type: 'string',
			default: TYPE
		},
		role: {
			type: 'string',
			description: 'authorizes BROWSER session for a particular role'
		},
		tenantId: {
			type: 'string',
			description: 'TENANT selected by the BROWSER session; role is the USER\'s role in it'
		}
	}
}

class BrowserSession extends session.Session {

	constructor() {
		super();

		this.set('isAuthenticated', false, 'server');
	}

	get isNew() {
		return this.snapshotAttribute('isNew', 'server');
	}
	
}

function materialize(browser$={}) {
	const browser_ = javascript.materialize(browser$, model, BrowserSession);
	browser_.set('isNew', browser$.isNew, 'server');
	browser_.set('isAuthenticated', browser$.isAuthenticated, 'server');

	return browser_;
}

module.exports = {
	BrowserSession,
	TYPE,
	model,
	materialize
}
