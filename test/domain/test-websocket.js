const assert = require('assert');

const websocket = require('../../domain/websocket');

describe('websocket domain', function() {
	describe('materialize', function() {
		it('default attributes', function() {
			const websocket_ = websocket.materialize();

			const websocket$ = websocket_.snapshot();

			assert.strictEqual(websocket$.realm, 'WEB');
			assert.strictEqual(websocket$.type, 'WEB#WEBSOCKET');
		})
	})
})