(function (global) {
	var defaultBase = '/api/v1';
	var hostname = global.location && global.location.hostname;
	if (hostname === '127.0.0.1' || hostname === 'localhost') {
		if ((global.location && global.location.port) === '4173' || !global.location.port) {
			defaultBase = 'http://127.0.0.1:4000/api/v1';
		}
	}

	var baseUrl = global.AUREL_API_BASE || defaultBase;

	function request(path, options) {
		options = options || {};
		var headers = Object.assign({}, options.headers || {});
		if (options.body !== undefined) {
			headers['Content-Type'] = 'application/json';
		}
		if (!headers['X-Request-ID']) {
			headers['X-Request-ID'] =
				global.crypto && typeof global.crypto.randomUUID === 'function'
					? global.crypto.randomUUID()
					: String(Date.now());
		}

		return fetch(baseUrl + path, {
			method: options.method || 'GET',
			headers: headers,
			body: options.body === undefined ? undefined : JSON.stringify(options.body),
			credentials: 'include',
		}).then(function (response) {
			return response.text().then(function (text) {
				var body = text ? JSON.parse(text) : {};
				if (!response.ok) {
					var error = new Error(
						body.error && body.error.message ? body.error.message : 'The server request failed.',
					);
					error.status = response.status;
					error.code = body.error && body.error.code;
					error.details = body.error && body.error.details;
					error.requestId = body.error && body.error.requestId;
					throw error;
				}
				return body.data;
			});
		});
	}

	global.AurelApi = {
		baseUrl: baseUrl,
		get: function (path) {
			return request(path, { method: 'GET' });
		},
		post: function (path, body) {
			return request(path, { method: 'POST', body: body });
		},
		patch: function (path, body) {
			return request(path, { method: 'PATCH', body: body });
		},
		delete: function (path, body) {
			return request(path, { method: 'DELETE', body: body });
		},
	};
})(window);
