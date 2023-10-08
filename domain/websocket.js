const assert = require('assert');

const { materialize: common } = require('gell-session/domain/session');

function materialize(session$={}) {
	const session_ = common(session$);
	session_.set('realm', 'WEB');
	session_.set('type', 'WEB#WEBSOCKET');
	session_.set('activeTs', session$.activeTs);
	session_.set('authorized', session$.authorized);
	session_.set('role', session$.role);
	session_.set('context', session$.context);

	return session_;
}

module.exports = {
	materialize
}
