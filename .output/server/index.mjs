globalThis.__nitro_main__ = import.meta.url;
import { i as HTTPError, n as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { t as HookableCore } from "./_libs/hookable.mjs";
import { r as FastResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
//#region #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/assets/admin-DQOQrrr0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bf7d-bjDDbR3dWHseED9iV1u26JLcc9w\"",
		"mtime": "2026-10-20T06:03:19.181Z",
		"size": 49021,
		"path": "../public/assets/admin-DQOQrrr0.js"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"4f95-3RXc3p2mhEAs1WBwaIvE0Y0uu0Y\"",
		"mtime": "2026-10-19T14:23:07.000Z",
		"size": 20373,
		"path": "../public/favicon.ico"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-10-19T14:23:07.000Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/assets/contact-Dst7UgCW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"28a-WWA2ZOZpP3qu4QeOj8Esk7cGqqA\"",
		"mtime": "2026-10-20T06:03:19.181Z",
		"size": 650,
		"path": "../public/assets/contact-Dst7UgCW.js"
	},
	"/assets/app-header-DM6P6osX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8b8c-9AftUtc9qDDw26VQHvuchbtKxSk\"",
		"mtime": "2026-10-20T06:03:19.181Z",
		"size": 35724,
		"path": "../public/assets/app-header-DM6P6osX.js"
	},
	"/assets/brand-BiFPwyHr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3b6c-w11Uz6qbNc8k/tVGL6/JGus2pM4\"",
		"mtime": "2026-10-20T06:03:19.181Z",
		"size": 15212,
		"path": "../public/assets/brand-BiFPwyHr.js"
	},
	"/assets/dashboard-BeYKd7fX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9d3f-9Q5O+GxX0PKJ3KEzmJGyr42gAm8\"",
		"mtime": "2026-10-20T06:03:19.191Z",
		"size": 40255,
		"path": "../public/assets/dashboard-BeYKd7fX.js"
	},
	"/assets/dist-CXzKXIIF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9710-OKWGc8WLiKs+OWr4LA9e4heCo6I\"",
		"mtime": "2026-10-20T06:03:19.192Z",
		"size": 38672,
		"path": "../public/assets/dist-CXzKXIIF.js"
	},
	"/assets/external-link-CYRtscDy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f0-o5rxlCkCIKk5JwxnhS2xB0Y1Gik\"",
		"mtime": "2026-10-20T06:03:19.192Z",
		"size": 240,
		"path": "../public/assets/external-link-CYRtscDy.js"
	},
	"/assets/dist-D0C0W9Fw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3dd90-iZ9moEGxAlzIsltt5/ZYpAizEMM\"",
		"mtime": "2026-10-20T06:03:19.192Z",
		"size": 253328,
		"path": "../public/assets/dist-D0C0W9Fw.js"
	},
	"/assets/loader-circle-DEwI5wn2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"85-w0upRG7+E2objyYfY0PVkPDmuFs\"",
		"mtime": "2026-10-20T06:03:19.193Z",
		"size": 133,
		"path": "../public/assets/loader-circle-DEwI5wn2.js"
	},
	"/assets/login-CRfYiw7T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dc3-eWnmf7H9b6mZKDaMHpccEb9LjFM\"",
		"mtime": "2026-10-20T06:03:19.195Z",
		"size": 3523,
		"path": "../public/assets/login-CRfYiw7T.js"
	},
	"/assets/Match-BqXd1cJV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1152-ntxvi8xPQ46aAXzixISyI32hlrk\"",
		"mtime": "2026-10-20T06:03:19.169Z",
		"size": 4434,
		"path": "../public/assets/Match-BqXd1cJV.js"
	},
	"/assets/matchContext-DAELj1yZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a2-XSja8H5rbmgF6sxzsQGFDJJ489A\"",
		"mtime": "2026-10-20T06:03:19.197Z",
		"size": 162,
		"path": "../public/assets/matchContext-DAELj1yZ.js"
	},
	"/assets/index-ASJwGqO1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"52cf4-WseZ7tA5kh94Dz6YY1Ki0M7Zn3Y\"",
		"mtime": "2026-10-20T06:03:19.169Z",
		"size": 339188,
		"path": "../public/assets/index-ASJwGqO1.js"
	},
	"/assets/message-circle-B6VKXz0g.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"186-vv8Nar4xp8a7tyzAq2stw+KbSP4\"",
		"mtime": "2026-10-20T06:03:19.213Z",
		"size": 390,
		"path": "../public/assets/message-circle-B6VKXz0g.js"
	},
	"/assets/preload-helper-B1aWYB4A.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1601-MQ5dVYq1yYVXHg45/GH/h7paFVQ\"",
		"mtime": "2026-10-20T06:03:19.223Z",
		"size": 5633,
		"path": "../public/assets/preload-helper-B1aWYB4A.js"
	},
	"/assets/r._slug-DzaPLABY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20a7-oj8xSl0zXg1nm2np/0qci5xPadI\"",
		"mtime": "2026-10-20T06:03:19.223Z",
		"size": 8359,
		"path": "../public/assets/r._slug-DzaPLABY.js"
	},
	"/assets/refresh-cw-BjLfY61D.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"136-L73JaMN99h305e6xPuU1AoBqR04\"",
		"mtime": "2026-10-20T06:03:19.223Z",
		"size": 310,
		"path": "../public/assets/refresh-cw-BjLfY61D.js"
	},
	"/assets/review-ExFRP_eN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f17-R6C6uRiWflRVX8Kw6EoH2aDptEU\"",
		"mtime": "2026-10-20T06:03:19.225Z",
		"size": 12055,
		"path": "../public/assets/review-ExFRP_eN.js"
	},
	"/assets/route-BJ4jInnx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8d-R7E2yKMErC73nZ8roNpo6ykiO8Q\"",
		"mtime": "2026-10-20T06:03:19.228Z",
		"size": 141,
		"path": "../public/assets/route-BJ4jInnx.js"
	},
	"/assets/routes-hY6lQKQX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7cee-vBA/SPMahc8Npj3tq3uXjR46e0I\"",
		"mtime": "2026-10-20T06:03:19.231Z",
		"size": 31982,
		"path": "../public/assets/routes-hY6lQKQX.js"
	},
	"/assets/store-BV-p_-ft.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24b-uMsFUePE6yFP/13hkaskc+62mqw\"",
		"mtime": "2026-10-20T06:03:19.231Z",
		"size": 587,
		"path": "../public/assets/store-BV-p_-ft.js"
	},
	"/assets/useSelector-D4oWBxsf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a7f-rD29nko1p2/I9PFEmX+jUCYLOgY\"",
		"mtime": "2026-10-20T06:03:19.232Z",
		"size": 10879,
		"path": "../public/assets/useSelector-D4oWBxsf.js"
	},
	"/assets/styles-C0D39bKD.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"156ab-XhNvUaPSG6CRC4GKYumxGI35DD0\"",
		"mtime": "2026-10-20T06:03:19.232Z",
		"size": 87723,
		"path": "../public/assets/styles-C0D39bKD.css"
	}
};
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_CDMrgu = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_CDMrgu
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
[].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new FastResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function useNitroHooks() {
	const nitroApp = useNitroApp();
	const hooks = nitroApp.hooks;
	if (hooks) return hooks;
	return nitroApp.hooks = new HookableCore();
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
//#endregion
//#region node_modules/nitro/dist/presets/cloudflare/runtime/_module-handler.mjs
function createHandler(hooks) {
	const nitroApp = useNitroApp();
	const nitroHooks = useNitroHooks();
	return {
		async fetch(request, env, context) {
			globalThis.__env__ = env;
			augmentReq(request, {
				env,
				context
			});
			const ctxExt = {};
			const url = new URL(request.url);
			if (hooks.fetch) {
				const res = await hooks.fetch(request, env, context, url, ctxExt);
				if (res) return res;
			}
			return await nitroApp.fetch(request);
		},
		scheduled(controller, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:scheduled", {
				controller,
				env,
				context
			}) || Promise.resolve());
		},
		email(message, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:email", {
				message,
				event: message,
				env,
				context
			}) || Promise.resolve());
		},
		queue(batch, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:queue", {
				batch,
				event: batch,
				env,
				context
			}) || Promise.resolve());
		},
		tail(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:tail", {
				traces,
				env,
				context
			}) || Promise.resolve());
		},
		trace(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:trace", {
				traces,
				env,
				context
			}) || Promise.resolve());
		}
	};
}
function augmentReq(cfReq, ctx) {
	const req = cfReq;
	req.ip = cfReq.headers.get("cf-connecting-ip") || void 0;
	req.runtime ??= { name: "cloudflare" };
	req.runtime.cloudflare = {
		...req.runtime.cloudflare,
		...ctx
	};
	req.waitUntil = ctx.context?.waitUntil.bind(ctx.context);
}
//#endregion
//#region node_modules/nitro/dist/presets/cloudflare/runtime/cloudflare-module.mjs
var cloudflare_module_default = createHandler({ fetch(cfRequest, env, context, url) {
	if (env.ASSETS && isPublicAssetURL(url.pathname)) return env.ASSETS.fetch(cfRequest);
} });
//#endregion
export { cloudflare_module_default as default };
