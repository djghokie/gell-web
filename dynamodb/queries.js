const role = require('../domain/role');

exports['roles.user'] = {
    name: 'roles.user',
	description: "returns enabled roles for user",
    parameters: {
        userId: 'string'
    },
    filter: (items, { userId }) => {
		return items.filter(s$ => s$.type === role.TYPE && s$.userId === userId && s$.enabled);
    },
    query: ({ userId }) => {
        return {
			table: 'dynamodb.table.session',
			hash: role.TYPE,
			options: {
				index: 'activity_type',
				filters: [{
					attr: 'userId',
					eq: userId
				}, {
					attr: 'enabled',
					eq: true
				}]
			}
		}
    }
}
