class ZBXApi {
	constructor(url, apiKey, options = {}) {
		this.url = url;
		this.apiKey = apiKey || '';
		this.authMode = options.authMode || (apiKey ? 'token' : 'session');
	}

	async get(resource, params, async = false) {
		if (async)
			return await this.req(resource + ".get", params, async);
		else
			return this.req(resource + ".get", params, async);
	}

	async update(resource, params, async = false) {
		if (async)
			return await this.req(resource + ".update", params, true);
		else
			return this.req(resource + ".update", params, async);
	}

	_requestOptions(method, params) {
		const headers = {
			"Content-Type": "application/json"
		};
		const body = {
			jsonrpc: "2.0",
			method: method,
			params: params,
			id: 2
		};
		const opts = {
			method: "POST",
			headers: headers,
			body: JSON.stringify(body)
		};

		if (this.authMode === 'session') {
			// Zabbix uses the zbx_session cookie when auth is null and no Bearer header.
			body.auth = null;
			opts.body = JSON.stringify(body);
			opts.credentials = 'same-origin';
		}
		else if (this.apiKey) {
			headers["Authorization"] = "Bearer " + this.apiKey;
		}

		return opts;
	}

	async req(method, params, async = false) {
		const opts = this._requestOptions(method, params);

		if (async) {
			const resp = await fetch(this.url, opts);
			return await resp.json();
		}

		return new Promise((resolve, reject) => {
			fetch(this.url, opts)
				.then((resp) => resp.json().then(resolve).catch(reject))
				.catch(reject);
		});
	}
}
