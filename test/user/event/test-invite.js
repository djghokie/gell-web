const assert = require('assert');

const { State } = require('gell');

const invite = require('../../../user/event/invite');

describe('invite user', function() {
	let org_;

	beforeEach(function() {
		org_ = new State();
		org_.set('id', '100');
		org_.project = function() {
			return this.snapshotPartial(['id']);
		}
	})

	it.skip('test', async function() {
		await invite.action();
	})

	describe('seed', function() {
		function assertAttributes(user$) {
			assert(user$);

			assert(user$.id);
			assert(user$.initiatedTs);
			assert.strictEqual(user$.type, 'WEB#USER');
			assert.deepStrictEqual(user$.roles, ['OPERATOR']);
			assert.strictEqual(user$.externalId, 'first@test.com');
			assert.strictEqual(user$.status, 'INVITED');
			assert.strictEqual(user$.parentId, org_.get('id'));
			assert.deepStrictEqual(user$.org, org_.project('association'));
			assert.strictEqual(user$.firstName, 'John');
			assert.strictEqual(user$.lastName, 'Doe');
			// assert(user$.activeTs);
		}

		it('returns user', async function() {
			const event = this.event({
				externalId: 'first@test.com',
				roles: ['OPERATOR'],
				additionalAttributes: {
					firstName: 'John',
					lastName: 'Doe',
				}
			});
			event.context = {
				org_
			}

			const user_ = await invite.seed(event);
			assert(user_);

			const user$ = user_.snapshot();
			assertAttributes(user$);
		})

		it('saves user', async function() {
			const event = this.event({
				externalId: 'first@test.com',
				roles: ['OPERATOR'],
				additionalAttributes: {
					firstName: 'John',
					lastName: 'Doe',
				}
			});
			event.context = {
				org_
			}

			await invite.seed(event);

			const [user$] = this.store.select({ type: 'WEB#USER' });
			assertAttributes(user$);
		})
	})
})