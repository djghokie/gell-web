process.env.DYNAMODB_PREFIX = 'local';

const { default: DependencyContainer } = require('gell-dependency/container');
const Store = require('gell-aws-dynamodb/mock/store');
const { compile } = require('gell-domain/type/compiler');

const operations = require('gell-session/dynamodb/operations');
const queries = require('gell-session/dynamodb/queries');

exports.mochaGlobalSetup = z => {}

exports.mochaGlobalTeardown = z => {}

function beforeAll() {
	const logger = { info() {}, debug() {}, warn() {}, error() {} };

	this.deps = new DependencyContainer({
		logger,
		TYPES: compile(),
	});

	this.event = params => ({ source: {}, context: {}, params, deps: this.deps });
}

function setupContext() {
	const store = new Store('id', 'type', this.deps);
	store.operations.registerModule(operations);
	store.queries.registerModule(queries);

	this.store = store;

	this.deps = this.deps.branch({ store });
}

exports.mochaHooks = {
	beforeAll: [beforeAll],
	beforeEach: [setupContext]
}
