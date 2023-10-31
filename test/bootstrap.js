process.env.DYNAMODB_PREFIX = 'local';

const runtime = require('gell-runtime/mocha');

const Store = require('gell-aws-dynamodb/mock/store');

exports.mochaGlobalSetup = z => {}

exports.mochaGlobalTeardown = z => {}

function setupContext(...args) {
	const store = new Store();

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
