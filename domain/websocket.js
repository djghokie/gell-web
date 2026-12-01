const javascript = require('gell-domain/binding/javascript');
const session = require('gell-session/domain/session');

const TYPE = "WEB#WEBSOCKET";

const model = {
	extends: [session.model],

	attributes: {
		type: {
			default: TYPE
		},
		authorized: 'boolean',  // WIP: this is probably redundant; can use status, activeTs, userId attributes
		role: 'string',
		context: 'object',
	}
}

module.exports = {
	TYPE,
	model,
	materialize: ws$ => javascript.materialize(ws$, model)
}
