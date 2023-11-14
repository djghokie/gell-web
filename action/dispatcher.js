const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

/**
 * Future dispatching actions events
 * 
 * WIP: this is implemented here because the gell-session/dispatcher is not quite ready for prime
 * time
 * 	- needs option to throw on action not found
 * 
 * WIP: see gell-session/dispatcher for notes on error handling
 */
function* dispatcher(catalog, deps) {
	assert(catalog, 'catalog is required');

	const { logger=console } = deps ? deps.resolve({ name: 'logger', optional: true }) : console;

	let arg = yield new State();

	/**
	 * WIP: placehoder for more generic naming feature
	 * 	- this is probably a feature of "catalog" dependency
	 * 
	 * @param {*} name 
	 * @returns 
	 */
	function resolveName(name) {
		return catalog[name];
	}

	function dispatch({ name, event }) {
		assert(_.isString(name), 'must provide catalog name');
		assert(event, 'event object is required');

		const handler = resolveName(name);
		assert(_.isFunction(handler), `catalog did not yield event handler for action (name=${name})`);

		logger.info(`dipatching action (name=${name})`);

		return handler(event);
	}

	while (true) {
		/**
		 * WIP: unclear how exceptions should be handled
		 * 	- without catching here, exception would exit the generator
		 * 	- with catching, caller would have to test the return value
		 */
		try {
			arg = yield dispatch(arg === undefined ? {} : arg);
		} catch (e) {
			// TODO: this should probably yield a custom "DispatcherError" or similar
			arg = yield e;
		}
	}
}

module.exports = dispatcher;