import { r as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-iHwz0hsX.mjs";
import { _ as require_jsx_runtime, v as require_react } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { b as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as LoaderCircle, b as MailCheck } from "../_libs/lucide-react.mjs";
import { n as Logo } from "./brand-CYj3EWBD.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-CjI70nLW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function friendly(msg) {
	const m = msg.toLowerCase();
	if (m.includes("invalid login")) return "That email and password don't match. Please try again.";
	if (m.includes("email not confirmed")) return "Please confirm your email first — check your inbox.";
	if (m.includes("already registered")) return "This email already has an account. Try signing in.";
	if (m.includes("password")) return "Password must be at least 6 characters.";
	if (m.includes("rate")) return "Too many attempts. Please wait a minute and try again.";
	return "Something went wrong. Please try again.";
}
function Login() {
	const navigate = useNavigate();
	const [mode, setMode] = (0, import_react.useState)("in");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		supabase.auth.getUser().then(({ data }) => {
			if (data.user) navigate({
				to: "/dashboard",
				replace: true
			});
		});
	}, [navigate]);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		if (mode === "in") {
			const { error } = await supabase.auth.signInWithPassword({
				email,
				password
			});
			setBusy(false);
			if (error) {
				toast.error(friendly(error.message));
				return;
			}
			toast.success("Welcome back!");
			navigate({ to: "/dashboard" });
		} else {
			const { data, error } = await supabase.auth.signUp({
				email,
				password,
				options: { emailRedirectTo: `${window.location.origin}/dashboard` }
			});
			setBusy(false);
			if (error) {
				toast.error(friendly(error.message));
				return;
			}
			if (data.session) {
				navigate({ to: "/dashboard" });
				return;
			}
			setSent(true);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-navy-hero flex min-h-screen flex-col items-center justify-center px-5 py-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { light: true }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "card-premium animate-fade-up mt-8 w-full max-w-md p-8 text-ink",
			children: sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, { className: "mx-auto h-12 w-12 text-gold" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-4 text-2xl text-navy",
						children: "Check your email"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-muted-foreground",
						children: [
							"We sent a confirmation link to ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: email }),
							". Tap it to open your dashboard."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-outline mt-6",
						onClick: () => {
							setSent(false);
							setMode("in");
						},
						children: "Back to sign in"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 rounded-full bg-muted p-1",
					children: ["in", "up"].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setMode(m),
						className: `rounded-full py-2 text-sm font-medium transition-all ${mode === m ? "bg-card text-navy shadow" : "text-muted-foreground"}`,
						children: m === "in" ? "Sign in" : "Create account"
					}, m))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-6 text-3xl text-navy",
					children: mode === "in" ? "Welcome back" : "Start collecting reviews"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "mt-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm font-medium",
							children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "email",
								required: true,
								value: email,
								onChange: (e) => setEmail(e.target.value),
								className: "input-ivory mt-1.5",
								placeholder: "you@shop.com"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm font-medium",
							children: ["Password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								required: true,
								minLength: 6,
								value: password,
								onChange: (e) => setPassword(e.target.value),
								className: "input-ivory mt-1.5",
								placeholder: "At least 6 characters"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "btn-gold w-full",
							disabled: busy,
							children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), mode === "in" ? "Sign in" : "Create account"]
						})
					]
				})
			] })
		})]
	});
}
//#endregion
export { Login as component };
