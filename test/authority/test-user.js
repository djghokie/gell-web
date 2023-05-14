const assert = require('assert');

const { init } = require('gell/future');

const userAuthority = require('../../authority/user');

describe('session authority', function() {
	it('can be constructed', function() {
		assert(userAuthority());
	})

	it('can be initialized', function() {
		init(userAuthority());
	})

	describe('new user', function() {
		let $user;

		beforeEach(function() {
			$user = init(userAuthority())[0];
		})

		it('yields user state', function() {
			const user_ = $user.next();
			
			assert(user_);
		})
	})
})
