import { r as __toESM } from "../_runtime.mjs";
import { _ as require_jsx_runtime, a as AccordionTrigger$1, i as AccordionItem$1, n as AccordionContent$1, r as AccordionHeader, t as Accordion$1, v as require_react } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { A as ChevronDown, M as ChartColumn, _ as MessageCircle, c as Send, d as RefreshCw, f as QrCode, g as MousePointerClick, j as Check, n as X, o as Star, u as ScanLine, v as Menu, w as Languages, y as Mail } from "../_libs/lucide-react.mjs";
import { n as Logo } from "./brand-CYj3EWBD.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { n as generateReview } from "./review-D0ygz3mS.mjs";
import { t as CONTACT } from "./contact-D7ec2902.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BPvJsFSq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Accordion = Accordion$1;
var AccordionItem = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionItem$1, {
	ref,
	className: cn("border-b", className),
	...props
}));
AccordionItem.displayName = "AccordionItem";
var AccordionTrigger = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionHeader, {
	className: "flex",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionTrigger$1, {
		ref,
		className: cn("flex flex-1 items-center justify-between py-4 text-sm font-medium cursor-pointer transition-all hover:underline text-left [&[data-state=open]>svg]:rotate-180", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" })]
	})
}));
AccordionTrigger.displayName = AccordionTrigger$1.displayName;
var AccordionContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent$1, {
	ref,
	className: "overflow-hidden text-sm data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down",
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("pb-4 pt-0", className),
		children
	})
}));
AccordionContent.displayName = AccordionContent$1.displayName;
var features = [
	{
		icon: QrCode,
		title: "One printable QR",
		text: "Put a beautiful QR card on your counter. Customers scan with any phone camera."
	},
	{
		icon: Languages,
		title: "Three languages",
		text: "English, हिंदी and मराठी drafts that sound natural, ready to edit."
	},
	{
		icon: ChartColumn,
		title: "Clear numbers",
		text: "See scans, copies and Google clicks for the last 7 or 30 days."
	}
];
var steps = [
	{
		icon: ScanLine,
		title: "Scan",
		text: "The customer scans your QR code."
	},
	{
		icon: MousePointerClick,
		title: "Pick words",
		text: "They tap a few words and a star rating. A draft appears."
	},
	{
		icon: Send,
		title: "Post on Google",
		text: "They edit if they like, copy, and post it on Google."
	}
];
var nav = [
	["how", "How it works"],
	["demo", "Try it"],
	["pricing", "Pricing"],
	["faq", "FAQ"]
];
var demoWords = [
	{
		en: "Good quality",
		hi: "अच्छी क्वालिटी",
		mr: "चांगली गुणवत्ता"
	},
	{
		en: "Fair prices",
		hi: "सही दाम",
		mr: "योग्य किंमत"
	},
	{
		en: "Friendly staff",
		hi: "मिलनसार स्टाफ",
		mr: "मनमिळाऊ कर्मचारी"
	},
	{
		en: "Fast service",
		hi: "तेज़ सर्विस",
		mr: "जलद सेवा"
	},
	{
		en: "Wide variety",
		hi: "बहुत सारी वैरायटी",
		mr: "भरपूर व्हरायटी"
	},
	{
		en: "Clean shop",
		hi: "साफ़ दुकान",
		mr: "स्वच्छ दुकान"
	}
];
var plans = [
	{
		name: "Free Trial",
		price: "₹0",
		per: "14 days",
		featured: false,
		badge: null
	},
	{
		name: "Basic",
		price: "₹299",
		per: "/month",
		featured: true,
		badge: "Most popular"
	},
	{
		name: "Yearly",
		price: "₹2,499",
		per: "/year",
		featured: false,
		badge: "2 months free"
	}
];
var planIncludes = [
	"QR review page",
	"3 languages",
	"Owner dashboard",
	"Support"
];
var faqs = [
	["Is it allowed by Google?", "Yes. Google allows businesses to ask customers for reviews. ReviewBoost only helps customers start a draft — they edit it and post it themselves on Google. We never post for anyone, never offer rewards, and show the same flow for every star rating."],
	["Can customers edit the text?", "Always. The draft is only a starting point. Customers can change every word before copying it, and they post it on Google themselves."],
	["Do I need an app?", "No. Customers scan the QR code with their normal phone camera and the page opens in the browser. You manage everything from a website dashboard."],
	["Which languages?", "English, हिंदी (Hindi) and मराठी (Marathi). Customers can switch any time on the review page."],
	["Can I cancel anytime?", "Yes. There is no lock-in. Just message us on WhatsApp or email and we'll take care of it."]
];
function useReveal() {
	(0, import_react.useEffect)(() => {
		const els = document.querySelectorAll(".reveal");
		if (!("IntersectionObserver" in window)) {
			els.forEach((e) => e.dataset["shown"] = "true");
			return;
		}
		const io = new IntersectionObserver((entries) => entries.forEach((en) => {
			if (en.isIntersecting) {
				en.target.dataset["shown"] = "true";
				io.unobserve(en.target);
			}
		}), { threshold: .12 });
		els.forEach((e) => io.observe(e));
		return () => io.disconnect();
	}, []);
}
function Landing() {
	useReveal();
	const [open, setOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen pb-20 md:pb-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "glass-header sticky top-0 z-40",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl items-center justify-between px-6 py-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { light: true }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							className: "hidden items-center gap-7 text-sm text-ivory/80 md:flex",
							children: [
								nav.map(([id, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: `#${id}`,
									className: "hover:text-gold-light",
									children: l
								}, id)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/login",
									className: "hover:text-gold-light",
									children: "Sign in"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/login",
									className: "btn-gold !px-5 !py-2",
									children: "Get started"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "text-ivory md:hidden",
							onClick: () => setOpen(!open),
							"aria-label": open ? "Close menu" : "Open menu",
							children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-6 w-6" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-6 w-6" })
						})
					]
				}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "flex flex-col gap-1 px-6 pb-5 text-ivory md:hidden",
					children: [nav.map(([id, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#${id}`,
						onClick: () => setOpen(false),
						className: "rounded-xl px-3 py-3 hover:bg-ivory/10",
						children: l
					}, id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "rounded-xl px-3 py-3 hover:bg-ivory/10",
						children: "Sign in"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-navy-hero relative -mt-[73px] overflow-hidden pt-[73px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hero-glow",
					"aria-hidden": true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative mx-auto max-w-4xl px-6 pb-28 pt-20 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "animate-fade-up text-sm uppercase tracking-[0.25em] text-gold-light",
							children: "For local shops"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "animate-fade-up mt-5 text-5xl leading-tight md:text-7xl",
							style: { animationDelay: "80ms" },
							children: [
								"Turn happy customers into",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gold-gradient italic",
									children: "Google"
								}),
								" reviews"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "animate-fade-up mx-auto mt-6 max-w-xl text-lg text-ivory/75",
							style: { animationDelay: "160ms" },
							children: "A simple QR code that helps customers write an honest review in their own language — in under a minute."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "animate-fade-up mt-10 flex flex-wrap justify-center gap-3",
							style: { animationDelay: "240ms" },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login",
								className: "btn-gold px-8 py-4 text-lg",
								children: "Get started"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#demo",
								className: "inline-flex items-center rounded-full border border-gold/50 px-8 py-4 text-lg text-ivory transition hover:bg-ivory/10",
								children: "Try it live"
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mx-auto -mt-14 grid max-w-6xl gap-6 px-6 md:grid-cols-3",
				children: features.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "card-premium reveal hover-lift relative p-8",
					style: { transitionDelay: `${i * 90}ms` },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid h-12 w-12 place-items-center rounded-2xl bg-navy text-gold-light",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(f.icon, { className: "h-6 w-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-5 text-xl text-navy",
							children: f.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-muted-foreground",
							children: f.text
						})
					]
				}, f.title))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "how",
				className: "mx-auto max-w-5xl scroll-mt-24 px-6 py-24",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "reveal text-center text-4xl text-navy",
						children: "How it works"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "gold-divider mx-auto mt-4" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-14 grid gap-10 md:grid-cols-3",
						children: steps.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "reveal hover-lift rounded-3xl p-4 text-center",
							style: { transitionDelay: `${i * 90}ms` },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto grid h-16 w-16 place-items-center rounded-full btn-gold !p-0 font-serif text-2xl",
									children: i + 1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "mt-5 flex items-center justify-center gap-2 text-xl text-navy",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-5 w-5 text-gold" }), s.title]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-muted-foreground",
									children: s.text
								})
							]
						}, s.title))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Demo, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pricing, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "faq",
				className: "mx-auto max-w-3xl scroll-mt-24 px-6 py-24",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "reveal text-center text-4xl text-navy",
						children: "Questions"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "gold-divider mx-auto mt-4" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
						type: "single",
						collapsible: true,
						className: "card-premium reveal mt-10 px-6",
						children: faqs.map(([q, a], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
							value: `q${i}`,
							className: "border-border last:border-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
								className: "text-left font-serif text-lg text-navy hover:no-underline",
								children: q
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
								className: "text-base text-muted-foreground",
								children: a
							})]
						}, q))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "contact",
				className: "mx-auto max-w-4xl scroll-mt-24 px-6 pb-24",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "reveal text-center text-4xl text-navy",
						children: "Contact us"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "gold-divider mx-auto mt-4" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-10 grid gap-6 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: CONTACT.whatsapp,
							target: "_blank",
							rel: "noreferrer",
							className: "card-premium reveal hover-lift block p-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid h-12 w-12 place-items-center rounded-2xl bg-navy text-gold-light",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-6 w-6" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-5 text-xl text-navy",
									children: "WhatsApp"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-muted-foreground",
									children: "Chat with us for plans, setup help or questions."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: CONTACT.email,
							className: "card-premium reveal hover-lift block p-8",
							style: { transitionDelay: "90ms" },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid h-12 w-12 place-items-center rounded-2xl bg-navy text-gold-light",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-6 w-6" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-5 text-xl text-navy",
									children: "Email"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 break-all text-muted-foreground",
									children: CONTACT.emailAddress
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "px-6 pb-24",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-navy-hero reveal relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] px-8 py-16 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hero-glow",
							"aria-hidden": true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "relative text-4xl md:text-5xl",
							children: [
								"Start collecting",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gold-gradient italic",
									children: "honest"
								}),
								" reviews today"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "relative mx-auto mt-4 max-w-lg text-ivory/75",
							children: "Set up your shop in minutes. 14 days free, no card needed."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "btn-gold relative mt-8 px-8 py-4 text-lg",
							children: "Start free trial"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "bg-navy-hero",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 md:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { light: true }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-center text-sm text-ivory/60",
						children: [
							"Please write an honest review. ·",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: CONTACT.email,
								className: "hover:text-gold-light",
								children: CONTACT.emailAddress
							}),
							" ",
							"· © ",
							(/* @__PURE__ */ new Date()).getFullYear(),
							" ReviewBoost"
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-header fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t px-4 py-3 md:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: "btn-gold flex-1 !py-3",
					children: "Get started"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: CONTACT.whatsapp,
					target: "_blank",
					rel: "noreferrer",
					className: "inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-gold/50 py-3 font-semibold text-ivory",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4" }), "WhatsApp us"]
				})]
			})
		]
	});
}
function Demo() {
	const [lang, setLang] = (0, import_react.useState)("en");
	const [sel, setSel] = (0, import_react.useState)([
		0,
		2,
		3
	]);
	const [seed, setSeed] = (0, import_react.useState)(1);
	const ref = (0, import_react.useRef)(null);
	const draft = generateReview({
		lang,
		shop: lang === "en" ? "Sharma General Store" : lang === "hi" ? "शर्मा जनरल स्टोर" : "शर्मा जनरल स्टोअर",
		words: sel.map((i) => demoWords[i][lang]),
		stars: 5,
		length: "short",
		seed
	});
	const toggle = (i) => setSel(sel.includes(i) ? sel.filter((x) => x !== i) : sel.length >= 4 ? sel : [...sel, i]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "demo",
		className: "scroll-mt-24 bg-muted/50 px-6 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "reveal text-center text-4xl text-navy",
					children: "Try it live"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "gold-divider mx-auto mt-4" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "reveal mt-4 text-center text-muted-foreground",
					children: "This is what your customers see. Tap 3 to 4 words."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "card-premium reveal mt-10 p-6 md:p-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1 text-gold",
								children: [
									0,
									1,
									2,
									3,
									4
								].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-5 w-5 fill-current" }, i))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-full bg-muted p-1 text-sm",
								children: [
									"en",
									"hi",
									"mr"
								].map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setLang(l),
									lang: l,
									className: `rounded-full px-3 py-1.5 transition-all ${lang === l ? "bg-card text-navy shadow" : "text-muted-foreground"}`,
									children: l === "en" ? "EN" : l === "hi" ? "हिंदी" : "मराठी"
								}, l))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 flex flex-wrap gap-2",
							lang,
							children: demoWords.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "chip",
								"data-selected": sel.includes(i),
								onClick: () => toggle(i),
								children: [sel.includes(i) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), w[lang]]
							}, w.en))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 rounded-2xl border border-border bg-ivory p-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								ref,
								lang,
								className: "min-h-16 text-ink",
								children: draft
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Demo only — customers always edit and post themselves."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "btn-outline",
								onClick: () => setSeed(seed + 1),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), "Regenerate"]
							})]
						})
					]
				})
			]
		})
	});
}
function Pricing() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "pricing",
		className: "mx-auto max-w-6xl scroll-mt-24 px-6 py-24",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "reveal text-center text-4xl text-navy",
				children: "Simple pricing"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "gold-divider mx-auto mt-4" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-14 grid items-center gap-6 md:grid-cols-3",
				children: plans.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `card-premium reveal hover-lift relative overflow-hidden p-8 ${p.featured ? "border-2 !border-gold md:scale-105 md:py-10" : ""}`,
					style: { transitionDelay: `${i * 90}ms` },
					children: [
						p.featured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "btn-gold absolute right-[-42px] top-5 w-40 rotate-45 !rounded-none !py-1 text-xs",
							children: p.badge
						}),
						!p.featured && p.badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute right-5 top-5 rounded-full bg-navy px-3 py-1 text-xs font-semibold text-gold-light",
							children: p.badge
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xl text-navy",
							children: p.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-serif text-5xl text-navy",
									children: p.price
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: p.per
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-6 space-y-2",
							children: planIncludes.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-gold" }), f]
							}, f))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-col gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login",
								className: p.featured ? "btn-gold" : "btn-outline",
								children: "Start free trial"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: CONTACT.whatsapp,
								target: "_blank",
								rel: "noreferrer",
								className: "btn-outline",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4" }), "Contact on WhatsApp"]
							})]
						})
					]
				}, p.name))
			})
		]
	});
}
//#endregion
export { Landing as component };
