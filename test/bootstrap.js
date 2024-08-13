process.env.DYNAMODB_PREFIX = 'local';

const runtime = require('gell-runtime/mocha');

const Store = require('gell-aws-dynamodb/mock/store');
const operationWrapper = require('gell-aws-dynamodb/operation-wrapper');

const sessionOperations = operationWrapper.ut(require('gell-session/dynamodb/operations'));

exports.mochaGlobalSetup = z => {}

exports.mochaGlobalTeardown = z => {}

function setupContext(...args) {
	const store = new Store();
	store.writeOptions.namedOperations = sessionOperations;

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
