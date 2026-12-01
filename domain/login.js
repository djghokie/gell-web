const session = require('gell-session/domain/session');
const javascript = require('gell-domain/binding/javascript');

const TYPE = "WEB#LOGIN";

const model = {
    extends: [session.model],
    description: "represent user logging in",
    attributes: {
        type: {
            type: 'string',
            default: TYPE
        },
        realm: {
            type: 'string',
            default: 'WEB'
        }
    }
}

module.exports = {
    TYPE,
    model,

    materialize: session$ => javascript.materialize(session$, model)
}

