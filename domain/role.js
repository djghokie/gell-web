const session = require('gell-session/domain/session');
const javascript = require('gell-domain/binding/javascript');

const TYPE = "WEB#ROLE";

const model = {
    extends: [session.model],
    attributes: {
        type: {
            type: 'string',
            default: TYPE
        },
        roleId: 'string',
        enabled: {
            type: 'boolean'
        }
    }
}

module.exports = {
    TYPE,
    model,

    materialize: session$ => javascript.materialize(session$, model)
}