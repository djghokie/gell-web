process.env.DYNAMODB_PREFIX = 'local';

const runtime = require('gell-runtime/mocha');

const Store = require('gell-aws-dynamodb/mock/store');
const queryWrapper = require('gell-aws-dynamodb/query-wrapper');
const operationWrapper = require('gell-aws-dynamodb/operation-wrapper');

const activeQueries = queryWrapper.ut(require('gell-session/dynamodb/active/queries'));
const sessionOperations = operationWrapper.ut(require('gell-session/dynamodb/operations'));

exports.mochaGlobalSetup = z => {}

exports.mochaGlobalTeardown = z => {}

function setupContext(...args) {
	const store = new Store();
	Object.assign(store.namedQueries,
		activeQueries,
	);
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
