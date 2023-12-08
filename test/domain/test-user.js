const assert = require('assert');
const _ = require('lodash');

const user = require('../../domain/user');

describe('user domain', function() {
	describe('materialize', function() {
		it('default attributes', function() {
			const user_ = user.materialize();

			const user$ = user_.snapshot();

			assert(_.isString(user$.id));
			assert.strictEqual(user$.type, 'WEB#USER');
		})

		it('full image', function() {
			const user_ = user.materialize({
				id: '100',
				type: 'CUSTOM#ADMIN',
				userName: 'dan@test.com',
				roles: ['user', 'admin'],
				email: 'dan@test.com',
				firstName: 'dan',
				lastName: 'gay',
				externalId: 'abc123',
				org: {
					id: '200',
					label: 'Test Org'
				}
			});

			const user$ = user_.snapshot();

			assert.strictEqual(user$.id, '100');
			assert.strictEqual(user$.type, 'CUSTOM#ADMIN');
			assert.strictEqual(user$.userName, 'dan@test.com');
			assert.deepStrictEqual(user$.roles, ['user', 'admin']);
			assert.strictEqual(user$.email, 'dan@test.com');
			assert.strictEqual(user$.firstName, 'dan');
			assert.strictEqual(user$.lastName, 'gay');
			// assert.strictEqual(user$.fullName, 'gay, dan');
			assert.strictEqual(user$.externalId, 'abc123');
			assert.deepStrictEqual(user$.org, { id: '200', label: 'Test Org' });
		})
	})
})