import { r as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-iHwz0hsX.mjs";
import { _ as require_jsx_runtime, v as require_react } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { E as ExternalLink, a as Store, d as RefreshCw, j as Check, m as Plus, o as Star } from "../_libs/lucide-react.mjs";
import { r as Skeleton } from "./brand-CYj3EWBD.mjs";
import { n as generateReview } from "./review-D0ygz3mS.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Route } from "./r._slug-E9er1ErP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/r._slug-CbqwifWO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var UI = {
	en: {
		rate: "How was your visit?",
		pick: "What did you like?",
		own: "Add your own word",
		short: "Short",
		detailed: "Detailed",
		draft: "Your review (you can edit it)",
		regen: "Regenerate",
		cta: "Copy and open Google",
		hint: "Paste your review on Google and tap Post.",
		copied: "Review copied! Paste it on Google.",
		copyFail: "Couldn't copy automatically — please select the text and copy it."
	},
	hi: {
		rate: "आपका अनुभव कैसा रहा?",
		pick: "आपको क्या पसंद आया?",
		own: "अपना शब्द जोड़ें",
		short: "छोटा",
		detailed: "विस्तार से",
		draft: "आपका रिव्यू (आप इसे बदल सकते हैं)",
		regen: "दूसरा बनाएँ",
		cta: "कॉपी करें और Google खोलें",
		hint: "Google पर अपना रिव्यू पेस्ट करें और Post दबाएँ।",
		copied: "रिव्यू कॉपी हो गया! Google पर पेस्ट करें।",
		copyFail: "अपने आप कॉपी नहीं हुआ — टेक्स्ट चुनकर कॉपी करें।"
	},
	mr: {
		rate: "तुमचा अनुभव कसा होता?",
		pick: "तुम्हाला काय आवडलं?",
		own: "तुमचा शब्द जोडा",
		short: "छोटा",
		detailed: "सविस्तर",
		draft: "तुमचा रिव्ह्यू (तुम्ही बदलू शकता)",
		regen: "दुसरा बनवा",
		cta: "कॉपी करा आणि Google उघडा",
		hint: "Google वर तुमचा रिव्ह्यू पेस्ट करा आणि Post दाबा.",
		copied: "रिव्ह्यू कॉपी झाला! Google वर पेस्ट करा.",
		copyFail: "आपोआप कॉपी झालं नाही — मजकूर निवडून कॉपी करा."
	}
};
function label(t, lang) {
	return (lang === "hi" ? t.label_hi : lang === "mr" ? t.label_mr : null) || t.label_en;
}
function copyText(text, ta) {
	let ok = false;
	try {
		if (ta) {
			ta.focus();
			ta.select();
			ok = document.execCommand("copy");
		}
	} catch {}
	try {
		navigator.clipboard?.writeText(text).catch(() => {});
		ok = ok || !!navigator.clipboard;
	} catch {}
	return ok;
}
function ReviewPage() {
	const { slug } = Route.useParams();
	const [state, setState] = (0, import_react.useState)("loading");
	const [biz, setBiz] = (0, import_react.useState)(null);
	const [tags, setTags] = (0, import_react.useState)([]);
	const [lang, setLang] = (0, import_react.useState)("en");
	const [stars, setStars] = (0, import_react.useState)(5);
	const [pop, setPop] = (0, import_react.useState)(0);
	const [selected, setSelected] = (0, import_react.useState)([]);
	const [own, setOwn] = (0, import_react.useState)([]);
	const [ownInput, setOwnInput] = (0, import_react.useState)("");
	const [length, setLength] = (0, import_react.useState)("short");
	const [seed, setSeed] = (0, import_react.useState)(() => Math.floor(Math.random() * 1e6));
	const [draft, setDraft] = (0, import_react.useState)("");
	const taRef = (0, import_react.useRef)(null);
	const logged = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const saved = localStorage.getItem("rb:lang");
		if (saved === "hi" || saved === "mr" || saved === "en") setLang(saved);
	}, []);
	(0, import_react.useEffect)(() => {
		localStorage.setItem("rb:lang", lang);
	}, [lang]);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data: b } = await supabase.from("businesses").select("id,name,google_review_url,hidden_tag_ids").eq("slug", slug).eq("is_active", true).maybeSingle();
			if (!b) return setState("missing");
			const { data: t } = await supabase.from("tags").select("*").or(`business_id.is.null,business_id.eq.${b.id}`).order("sort_order");
			setBiz(b);
			setTags((t ?? []).filter((x) => !b.hidden_tag_ids.includes(x.id)));
			setState("ok");
		})();
	}, [slug]);
	const log = (type) => {
		if (biz) supabase.from("events").insert({
			business_id: biz.id,
			type,
			language: lang
		}).then(() => {});
	};
	(0, import_react.useEffect)(() => {
		if (biz && !logged.current) {
			logged.current = true;
			log("scan");
		}
	}, [biz]);
	const words = (0, import_react.useMemo)(() => [...tags.filter((t) => selected.includes(t.id)).map((t) => label(t, lang)), ...own], [
		tags,
		selected,
		own,
		lang
	]);
	(0, import_react.useEffect)(() => {
		if (biz) setDraft(generateReview({
			lang,
			shop: biz.name,
			words,
			stars,
			length,
			seed
		}));
	}, [
		biz,
		lang,
		words,
		stars,
		length,
		seed
	]);
	const t = UI[lang];
	function go() {
		if (!biz) return;
		const ok = copyText(draft, taRef.current);
		log("copy");
		if (ok) toast.success(t.copied);
		else toast.error(t.copyFail);
		log("google_click");
		window.open(biz.google_review_url, "_blank", "noopener");
	}
	if (state === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "mx-auto h-10 w-56" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "mx-auto mt-6 h-10 w-64" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-8 flex flex-wrap justify-center gap-2",
			children: Array.from({ length: 8 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-9 w-28 rounded-full" }, i))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "mt-8 h-32" })
	] });
	if (state === "missing") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "card-premium animate-fade-up p-10 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "mx-auto h-12 w-12 text-gold" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-4 text-3xl text-navy",
				children: "Page unavailable"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "gold-divider mx-auto my-4" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "This review page isn't active right now. Please ask the shop for a new QR code."
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		lang,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto grid w-full max-w-xs grid-cols-3 rounded-full bg-muted p-1 text-sm animate-fade-up",
				children: [
					["en", "EN"],
					["hi", "हिंदी"],
					["mr", "मराठी"]
				].map(([k, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setLang(k),
					className: `rounded-full py-2 font-medium transition-all ${lang === k ? "btn-gold !rounded-full !py-2" : "text-muted-foreground"}`,
					children: l
				}, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-8 text-center text-4xl text-navy animate-fade-up",
				children: biz.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "gold-divider mx-auto mt-4" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-center font-medium",
				children: t.rate
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex justify-center gap-2",
				children: [
					1,
					2,
					3,
					4,
					5
				].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"aria-label": `${n} stars`,
					onClick: () => {
						setStars(n);
						setPop((p) => p + 1);
					},
					className: n === stars ? "animate-star-pop" : "",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `h-10 w-10 transition-colors ${n <= stars ? "fill-gold text-gold" : "text-gold/40"}` })
				}, `${n}-${n === stars ? pop : 0}`))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-center font-medium",
				children: t.pick
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap justify-center gap-2",
				children: [tags.map((tag, i) => {
					const on = selected.includes(tag.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						"data-selected": on,
						className: "chip animate-chip",
						style: { animationDelay: `${i * 35}ms` },
						onClick: () => setSelected(on ? selected.filter((s) => s !== tag.id) : [...selected, tag.id]),
						children: [on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), label(tag, lang)]
					}, tag.id);
				}), own.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					"data-selected": "true",
					className: "chip animate-chip",
					onClick: () => setOwn(own.filter((o) => o !== w)),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), w]
				}, w))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mx-auto mt-3 flex max-w-xs gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					const v = ownInput.trim();
					if (v && !own.includes(v)) setOwn([...own, v]);
					setOwnInput("");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "input-ivory !py-2 text-sm",
					placeholder: t.own,
					value: ownInput,
					onChange: (e) => setOwnInput(e.target.value),
					maxLength: 40
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-outline !px-3 !py-2",
					"aria-label": t.own,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 rounded-full bg-muted p-1 text-sm",
					children: ["short", "detailed"].map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setLength(l),
						className: `rounded-full px-4 py-1.5 transition-all ${length === l ? "bg-card text-navy shadow" : "text-muted-foreground"}`,
						children: t[l]
					}, l))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setSeed((s) => s + 1),
					className: "btn-outline !py-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), t.regen]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-4 block text-sm text-muted-foreground",
				children: [t.draft, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					ref: taRef,
					lang,
					value: draft,
					onChange: (e) => setDraft(e.target.value),
					rows: length === "short" ? 4 : 7,
					className: "input-ivory mt-2 resize-none text-base leading-relaxed text-ink"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onClick: go,
				disabled: !draft.trim(),
				className: "btn-gold mt-5 w-full py-4 text-lg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-5 w-5" }), t.cta]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-center text-sm text-muted-foreground",
				children: t.hint
			})
		]
	});
}
function Shell({ children, lang = "en" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		lang,
		className: "min-h-screen",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "bg-navy-hero h-28" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto -mt-16 max-w-lg px-4 pb-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "card-premium p-6",
				children
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-6 text-center text-xs text-muted-foreground",
				children: "Please write an honest review. · ReviewBoost"
			})]
		})]
	});
}
//#endregion
export { ReviewPage as component };
