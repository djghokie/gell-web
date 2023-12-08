const javascript = require('gell-domain/binding/javascript');
const session = require('gell-session/domain/session');

const TYPE = "WEB#WEBSOCKET";

const model = {
	extends: [session.model],

	attributes: {
		type: {
			default: TYPE
		},
		authorized: 'boolean',
		role: 'string',
		context: 'complex',
	}
}

module.exports = {
	TYPE,
	model,
	materialize: ws$ => javascript.materialize(ws$, model)
}
