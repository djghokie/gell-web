const assert = require('assert');
const _ = require('lodash');

const { init } = require('gell/future');
const validate = require('gell-session/validate');
const { reverse } = require('gell-aws-dynamodb/snapshot/page');

exports.api = async function(event) {
    validate.basic(event);

    const { params={}, deps } = event;

    const { type } = params;
    assert(type, 'session type is required');

    const { store } = deps.resolve('store');

	const [$page] = init(reverse(store, 'activity', { type }));

	return $page.next({ params }).value;
}