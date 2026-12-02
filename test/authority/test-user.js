const assert = require('assert');
const _ = require('lodash');

const { default: init } = require('gell-future');

const userAuthority = require('../../authority/user');

describe('session authority', function() {
	it('can be constructed', function() {
		assert(userAuthority());
	})

	it('can be initialized', function() {
		init(userAuthority());
	})

	describe('new user', function() {
		let $authority;

		beforeEach(function() {
			[$authority] = init(userAuthority());
		})

		it('has an id', function() {
			let user = $authority.next().value;

			let user$ = user.snapshot();
	
			assert(user$.id);
		})

		it('has correct roles', function() {
			let user = $authority.next().value;

			let user$ = user.snapshot();
	
			assert.deepStrictEqual(user$.roles, ['anonymous']);
		})
	})
})
