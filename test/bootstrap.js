process.env.DYNAMODB_PREFIX = 'local';

const { bind } = require('gell/future');
const runtime = require('gell-runtime/mocha');

const get = require('gell-aws-dynamodb/mock/get');
const put = require('gell-aws-dynamodb/mock/put');
const update = require('gell-aws-dynamodb/mock/update');

exports.mochaGlobalSetup = z => {
	// console.debug('$$$$$$', 'global')
}

exports.mochaGlobalTeardown = z => {
	// console.debug('$$$$$$', 'tear down')
}

function setupContext(...args) {
	const items = [];

	const store = {}
	bind(get(items), store, 'lookup');
	bind(put(items), store, 'save');
	bind(update(items), store, 'update');

	this.saved = items;
	this.store = store;

	this.deps = this.deps.branch({
		sessionStore: store
	});

	this.deps.alias('sessionStore', 'store');
}

exports.mochaHooks = {
	beforeAll: [runtime.beforeAll],

	beforeEach: [setupContext]
}
