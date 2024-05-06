const assert = require('assert');

const validate = require('gell-session/validate');

async function doLookup(type, id, deps) {
    const { store } = deps.resolve('store');

    return store.lookup({ type, id });
}

/**
 * WIP: optionally materialize State
 *  - or should this be a different event
 *      - called "restore" or something similar?
 * 
 * @param {*} event 
 * @returns 
 */
exports.effect = async function(event) {
    validate.basic(event);

    const { params={}, deps } = event;

    const { type, id } = params;
    assert(type, 'session type is required');
    assert(id, 'session id is required');

    return doLookup(type, id, deps);
}

/**
 * WIP: optionally materialize State
 *  - or should this be a different event
 *      - called "restore" or something similar?
 * 
 * @param {*} event 
 * @returns 
 */
exports.api = async function(event) {
    validate.basic(event);

    const { params={}, deps } = event;

    const { type, id } = params;
    assert(type, 'session type is required');
    assert(id, 'session id is required');

    const session$ = await doLookup(type, id, deps);

    if (!session$) throw new Error(`no session (id=${id}) found`);

    // return session.materialize(session$);

    return session$;
}
