const assert = require('assert');
const _ = require('lodash');

/**
 * @deprecated use gell-session/directory instead
 */
module.exports = class EventCatalog {

	constructor(events) {
		this.events = events;
	}

	/**
	 * WIP: add support for querying events (for UI purposed) 
	 * 
	 * @returns 
	 */
	all() {
		const names = Object.keys(this.events);
		names.sort((n1, n2) => n1.localeCompare(n2));

		return names.map(n => {
			const { __metadata } = this.events[n];

			return __metadata || { name: n };
		});
	}

	lookupTrigger(eventName, triggerName) {
		assert(_.isString(eventName), 'eventName is required');
		assert(_.isString(triggerName), 'triggerName is required');

		const event = this.events[eventName];
		if (event) {
			var {__metadata, [triggerName]: trigger} = event;

			if (trigger && !__metadata) {
				__metadata = {
					name: eventName
				}
			}
		}

		return [__metadata, trigger];
	}

}
