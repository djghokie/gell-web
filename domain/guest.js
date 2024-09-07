const session = require('gell-session/domain/session');
const javascript = require('gell-domain/binding/javascript');

const TYPE = "WEB#GUEST";

/**
 * Represents a "guest" visiting a website
 * 
 * WIP: this might not be necessary
 *  - USER could maybe be used instead
 */
const model = {
    extends: [session.model],
    attributes: {
        type: {
            type: 'string',
            default: TYPE
        },
    }
}

module.exports = {
    TYPE,
    model,
    materialize: session$ => javascript.materialize(session$, model)
}