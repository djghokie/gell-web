const assert = require('assert');


/**
 * WIP: this could be replaced with a general activity named query
 * 	- in gell-session
 */
exports['activity'] = ({ type }) => {
	assert(type, 'named query "activity" requires argument "type"');

	return {
		table: 'dynamodb.table.session',
		hash: type,
		options: {
			index: 'activity_type',
			reverse: true
		}
	}
}
