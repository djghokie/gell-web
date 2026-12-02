const assert = require('assert');

const websocket = require('../../domain/websocket');

describe('websocket domain', function() {
	describe('materialize', function() {
		it('default attributes', function() {
			const websocket_ = websocket.materialize();

			const websocket$ = websocket_.snapshot();

			assert.strictEqual(websocket$.type, 'WEB#WEBSOCKET');
		})

		it('full image', function() {
			const websocket_ = websocket.materialize({
				activeTs: Date.now()
			});

			const websocket$ = websocket_.snapshot();

			assert.strictEqual(websocket$.type, 'WEB#WEBSOCKET');
			assert(typeof websocket$.activeTs === 'number');
		})
	})
})