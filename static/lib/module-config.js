/**
 * Detect Zabbix frontend-module hosting and expose ZBXWIZZ_CONFIG.
 * Standalone deploys are unchanged (this script is a no-op outside modules/).
 */
(function (global) {
	'use strict';

	if (global.ZBXWIZZ_CONFIG && global.ZBXWIZZ_CONFIG.authMode) {
		return;
	}

	var path = global.location && global.location.pathname ? global.location.pathname : '';
	var match = path.match(/^(.*\/)?modules\/[^/]+\/assets\/workbench\//);

	if (!match) {
		return;
	}

	var rootPrefix = match[1] || '/';
	if (rootPrefix.charAt(0) !== '/') {
		rootPrefix = '/' + rootPrefix;
	}

	global.ZBXWIZZ_CONFIG = {
		authMode: 'session',
		apiUrl: rootPrefix + 'api_jsonrpc.php',
		moduleMode: true
	};
})(typeof window !== 'undefined' ? window : this);
