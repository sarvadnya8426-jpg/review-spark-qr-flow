import { _ as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as Star } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/brand-CYj3EWBD.js
var import_jsx_runtime = require_jsx_runtime();
function Logo({ light = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/",
		className: "inline-flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "grid h-9 w-9 place-items-center rounded-xl btn-gold !p-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-4 w-4 fill-navy text-navy" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `font-serif text-xl font-semibold ${light ? "text-ivory" : "text-navy"}`,
			children: "ReviewBoost"
		})]
	});
}
function Skeleton({ className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `skeleton-shimmer ${className}` });
}
function HonestFooter() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-6 text-center text-xs text-muted-foreground",
		children: "Please write an honest review."
	});
}
//#endregion
export { Logo as n, Skeleton as r, HonestFooter as t };
