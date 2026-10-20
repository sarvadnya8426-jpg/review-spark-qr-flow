import { r as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-iHwz0hsX.mjs";
import { _ as require_jsx_runtime, v as require_react } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { D as Download, E as ExternalLink, O as Crown, S as LoaderCircle, T as Info, _ as MessageCircle, a as Store, i as Trash2, j as Check, k as Copy, m as Plus, p as Printer, y as Mail } from "../_libs/lucide-react.mjs";
import { r as Skeleton, t as HonestFooter } from "./brand-CYj3EWBD.mjs";
import { t as AppHeader } from "./app-header-DtG9QyqW.mjs";
import { i as slugify, r as isValidGoogleUrl, t as SLUG_RE } from "./review-D0ygz3mS.mjs";
import { i as isExpired, n as PLAN_LABEL, r as daysLeft, t as CONTACT } from "./contact-D7ec2902.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Route } from "./dashboard-BC4bF715.mjs";
import { t as require_lib } from "../_libs/qrcode.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-DpEor-q4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_lib = /* @__PURE__ */ __toESM(require_lib());
var NAVY = "#0B1B34";
var GOLD = "#C9A227";
var GOLD_LIGHT = "#E6C766";
var IVORY = "#FAF7F0";
function qrDataUrl(text, size = 600) {
	return import_lib.toDataURL(text, {
		width: size,
		margin: 2,
		color: {
			dark: NAVY,
			light: "#FFFFFF"
		},
		errorCorrectionLevel: "M"
	});
}
function downloadDataUrl(url, filename) {
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
}
function loadImg(src) {
	return new Promise((res, rej) => {
		const i = new Image();
		i.onload = () => res(i);
		i.onerror = rej;
		i.src = src;
	});
}
async function qrCardDataUrl(shopName, link) {
	if (document.fonts?.ready) await document.fonts.ready;
	const W = 1200, H = 1700;
	const c = document.createElement("canvas");
	c.width = W;
	c.height = H;
	const x = c.getContext("2d");
	const bg = x.createLinearGradient(0, 0, 0, H);
	bg.addColorStop(0, NAVY);
	bg.addColorStop(1, "#13294B");
	x.fillStyle = bg;
	x.fillRect(0, 0, W, H);
	const glow = x.createRadialGradient(W / 2, 0, 0, W / 2, 0, 900);
	glow.addColorStop(0, "rgba(201,162,39,0.35)");
	glow.addColorStop(1, "rgba(201,162,39,0)");
	x.fillStyle = glow;
	x.fillRect(0, 0, W, H);
	x.strokeStyle = GOLD;
	x.lineWidth = 6;
	x.strokeRect(40, 40, 1120, 1620);
	x.lineWidth = 2;
	x.strokeRect(60, 60, 1080, 1580);
	x.textAlign = "center";
	x.fillStyle = IVORY;
	let fs = 92;
	x.font = `600 ${fs}px "Playfair Display", serif`;
	while (x.measureText(shopName).width > 980 && fs > 40) {
		fs -= 4;
		x.font = `600 ${fs}px "Playfair Display", serif`;
	}
	x.fillText(shopName, W / 2, 260);
	const gg = x.createLinearGradient(W / 2 - 100, 0, 700, 0);
	gg.addColorStop(0, GOLD_LIGHT);
	gg.addColorStop(1, GOLD);
	x.fillStyle = gg;
	x.fillRect(W / 2 - 100, 310, 200, 6);
	x.fillStyle = GOLD_LIGHT;
	x.font = `500 64px "Playfair Display", serif`;
	x.fillText("Scan to review us", W / 2, 430);
	x.font = `48px serif`;
	x.fillText("★ ★ ★ ★ ★", W / 2, 510);
	const box = 760, bx = 440 / 2, by = 580;
	x.fillStyle = "#FFFFFF";
	x.beginPath();
	x.roundRect(bx, by, box, box, 48);
	x.fill();
	const img = await loadImg(await qrDataUrl(link, 680));
	x.drawImage(img, 260, 620, 680, 680);
	x.fillStyle = "rgba(250,247,240,0.75)";
	x.font = `400 34px Inter, sans-serif`;
	x.fillText("Please write an honest review.", W / 2, 1450);
	x.fillStyle = GOLD;
	x.font = `600 30px Inter, sans-serif`;
	x.fillText("ReviewBoost", W / 2, 1580);
	return c.toDataURL("image/png");
}
var flag = (id, k) => typeof window !== "undefined" && localStorage.getItem(`rb:${id}:${k}`) === "1";
var setFlag = (id, k) => localStorage.setItem(`rb:${id}:${k}`, "1");
function Dashboard() {
	const { user } = Route.useRouteContext();
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [biz, setBiz] = (0, import_react.useState)(null);
	const [tags, setTags] = (0, import_react.useState)([]);
	const [events, setEvents] = (0, import_react.useState)([]);
	const [, force] = (0, import_react.useState)(0);
	const rerender = () => force((n) => n + 1);
	const load = (0, import_react.useCallback)(async () => {
		const { data: b } = await supabase.from("businesses").select("*").eq("owner_id", user.id).maybeSingle();
		setBiz(b);
		const tagQ = supabase.from("tags").select("*").order("sort_order");
		const { data: t } = b ? await tagQ.or(`business_id.is.null,business_id.eq.${b.id}`) : await tagQ.is("business_id", null);
		setTags(t ?? []);
		if (b) {
			const since = (/* @__PURE__ */ new Date(Date.now() - 2592e6)).toISOString();
			const { data: e } = await supabase.from("events").select("type,created_at").eq("business_id", b.id).gte("created_at", since).limit(1e4);
			setEvents(e ?? []);
		}
		setLoading(false);
	}, [user.id]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const link = biz && typeof window !== "undefined" ? `${window.location.origin}/r/${biz.slug}` : "";
	const scans = events.filter((e) => e.type === "scan").length;
	const steps = biz ? [
		{
			label: "Add shop details",
			done: !!biz.google_review_url
		},
		{
			label: "Choose words",
			done: flag(biz.id, "words") || biz.hidden_tag_ids.length > 0 || tags.some((t) => t.business_id)
		},
		{
			label: "Download QR",
			done: flag(biz.id, "qr")
		},
		{
			label: "Test your page",
			done: flag(biz.id, "test") || scans > 0
		}
	] : [
		{
			label: "Add shop details",
			done: false
		},
		{
			label: "Choose words",
			done: false
		},
		{
			label: "Download QR",
			done: false
		},
		{
			label: "Test your page",
			done: false
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppHeader, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-6xl space-y-6 px-5 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "animate-fade-up",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-4xl text-navy",
						children: biz ? biz.name : "Welcome to ReviewBoost"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-muted-foreground",
						children: biz ? "Here's how your review page is doing." : "Let's set up your shop in a few minutes."
					})]
				}),
				loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-6 md:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-48 md:col-span-2" })
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checklist, { steps }),
					biz && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanCard, { biz }),
					biz && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stats, { events }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-6 lg:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShopForm, {
							biz,
							userId: user.id,
							onSaved: load
						}), biz ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrPanel, {
							biz,
							link,
							onAction: (k) => {
								setFlag(biz.id, k);
								rerender();
							}
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "card-premium grid place-items-center p-10 text-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "mx-auto h-10 w-10 text-gold" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-muted-foreground",
								children: "Save your shop details to get your QR code."
							})] })
						})]
					}),
					biz && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WordsPanel, {
						biz,
						tags,
						onChange: load,
						onSaved: () => {
							setFlag(biz.id, "words");
							rerender();
						}
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HonestFooter, {})
			]
		})]
	});
}
function Checklist({ steps }) {
	const done = steps.filter((s) => s.done).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "card-premium animate-fade-up p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl text-navy",
					children: "Getting started"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-sm text-muted-foreground",
					children: [
						done,
						"/",
						steps.length,
						" done"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 h-1.5 overflow-hidden rounded-full bg-muted",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full rounded-full btn-gold !p-0 transition-all",
					style: { width: `${done / steps.length * 100}%` }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-5 grid gap-3 sm:grid-cols-4",
				children: steps.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${s.done ? "btn-gold !p-0" : "border border-border text-muted-foreground"}`,
						children: s.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) : i + 1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: s.done ? "text-navy line-through decoration-gold/60" : "text-ink",
						children: s.label
					})]
				}, s.label))
			})
		]
	});
}
function PlanCard({ biz }) {
	const left = daysLeft(biz.plan_expires_at);
	const expired = isExpired(biz.plan_expires_at);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "card-premium animate-fade-up flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-12 w-12 place-items-center rounded-2xl bg-navy text-gold-light",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-6 w-6" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Your plan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-serif text-2xl text-navy",
					children: PLAN_LABEL[biz.plan] ?? biz.plan
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: `text-sm ${expired ? "text-destructive" : "text-muted-foreground"}`,
					children: expired ? "Expired — contact us to renew" : `${left} day${left === 1 ? "" : "s"} left`
				})
			] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "btn-gold",
				href: CONTACT.whatsapp,
				target: "_blank",
				rel: "noreferrer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4" }), "Contact on WhatsApp"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "btn-outline",
				href: CONTACT.email,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4" }), "Email us"]
			})]
		})]
	});
}
function Stats({ events }) {
	const [days, setDays] = (0, import_react.useState)(7);
	const s = (0, import_react.useMemo)(() => {
		const since = Date.now() - days * 864e5;
		const f = events.filter((e) => new Date(e.created_at).getTime() >= since);
		const c = (t) => f.filter((e) => e.type === t).length;
		return {
			scan: c("scan"),
			copy: c("copy"),
			click: c("google_click")
		};
	}, [events, days]);
	const conv = s.scan ? Math.round(s.click / s.scan * 100) : 0;
	const cards = [
		["Scans", s.scan],
		["Copies", s.copy],
		["Google clicks", s.click],
		["Conversion", `${conv}%`]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl text-navy",
				children: "Your numbers"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-full bg-muted p-1 text-sm",
				children: [7, 30].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setDays(d),
					className: `rounded-full px-4 py-1.5 transition-all ${days === d ? "bg-card text-navy shadow" : "text-muted-foreground"}`,
					children: [d, " days"]
				}, d))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-2 gap-4 md:grid-cols-4",
			children: cards.map(([l, v], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "card-premium animate-fade-up p-5",
				style: { animationDelay: `${i * 60}ms` },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: l
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 font-serif text-4xl text-navy",
					children: v
				})]
			}, l))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-xs text-muted-foreground",
			children: "Conversion = Google clicks ÷ scans."
		})
	] });
}
function ShopForm({ biz, userId, onSaved }) {
	const [name, setName] = (0, import_react.useState)(biz?.name ?? "");
	const [slug, setSlug] = (0, import_react.useState)(biz?.slug ?? "");
	const [slugTouched, setSlugTouched] = (0, import_react.useState)(!!biz);
	const [url, setUrl] = (0, import_react.useState)(biz?.google_review_url ?? "");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)({});
	async function save(e) {
		e.preventDefault();
		const errs = {};
		if (!name.trim()) errs.name = "Please enter your shop name.";
		if (!SLUG_RE.test(slug)) errs.slug = "Use lowercase letters, numbers and hyphens only.";
		if (!isValidGoogleUrl(url)) errs.url = "Link must start with https://g.page/, https://search.google.com/ or https://maps.app.goo.gl/";
		setErrors(errs);
		if (Object.keys(errs).length) return;
		setBusy(true);
		const { data: free } = await supabase.rpc("slug_available", {
			_slug: slug,
			...biz ? { _exclude: biz.id } : {}
		});
		if (!free) {
			setBusy(false);
			setErrors({ slug: "This link name is taken. Try another." });
			return;
		}
		const row = {
			name: name.trim(),
			slug,
			google_review_url: url.trim()
		};
		const { error } = biz ? await supabase.from("businesses").update(row).eq("id", biz.id) : await supabase.from("businesses").insert({
			...row,
			owner_id: userId
		});
		setBusy(false);
		if (error) {
			toast.error("Couldn't save. Please try again.");
			return;
		}
		toast.success("Shop details saved");
		onSaved();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: save,
		className: "card-premium animate-fade-up space-y-4 p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl text-navy",
				children: "Shop details"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Shop name",
				error: errors.name,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "input-ivory",
					value: name,
					onChange: (e) => {
						setName(e.target.value);
						if (!slugTouched) setSlug(slugify(e.target.value));
					},
					placeholder: "Sharma General Store"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Page link",
				error: errors.slug,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm text-muted-foreground",
						children: "/r/"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "input-ivory",
						value: slug,
						onChange: (e) => {
							setSlugTouched(true);
							setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
						},
						placeholder: "sharma-general-store"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
				label: "Google review link",
				error: errors.url,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "input-ivory",
					value: url,
					onChange: (e) => setUrl(e.target.value),
					placeholder: "https://g.page/r/..."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 flex gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-4 w-4 shrink-0 text-gold" }), "Where to find it: open Google Business Profile (search your shop on Google while signed in) → “Ask for reviews” or “Share review form” → copy the link."]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				className: "btn-gold",
				disabled: busy,
				children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), "Save details"]
			})
		]
	});
}
function Field({ label, error, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
			className: "mb-1.5 block text-sm font-medium",
			children: label
		}),
		children,
		error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-destructive",
			children: error
		})
	] });
}
function QrPanel({ biz, link, onAction }) {
	const [qr, setQr] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		qrDataUrl(link).then(setQr);
	}, [link]);
	async function copyLink() {
		try {
			await navigator.clipboard.writeText(link);
			toast.success("Link copied");
		} catch {
			toast.error("Couldn't copy. Please copy it manually.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "card-premium animate-fade-up p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-xl text-navy",
			children: "Your QR code"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-start",
			children: [qr ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: qr,
				alt: "QR code for your review page",
				className: "h-44 w-44 rounded-2xl border border-border"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-44 w-44" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 rounded-xl bg-muted p-2 pl-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: link
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: copyLink,
							className: "btn-outline ml-auto !px-3 !py-1.5",
							"aria-label": "Copy link",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "btn-gold",
								onClick: () => {
									downloadDataUrl(qr, `${biz.slug}-qr.png`);
									onAction("qr");
								},
								disabled: !qr,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), "Download QR"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "btn-outline",
								onClick: async () => {
									downloadDataUrl(await qrCardDataUrl(biz.name, link), `${biz.slug}-qr-card.png`);
									onAction("qr");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4" }), "Download QR card"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								className: "btn-outline",
								href: `/r/${biz.slug}`,
								target: "_blank",
								rel: "noreferrer",
								onClick: () => onAction("test"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" }), "Preview my page"]
							})
						]
					}),
					!biz.is_active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: "Your page is currently turned off by an admin."
					})
				]
			})]
		})]
	});
}
function WordsPanel({ biz, tags, onChange, onSaved }) {
	const defaults = tags.filter((t) => !t.business_id);
	const custom = tags.filter((t) => t.business_id);
	const [hidden, setHidden] = (0, import_react.useState)(biz.hidden_tag_ids);
	const [en, setEn] = (0, import_react.useState)(""), [hi, setHi] = (0, import_react.useState)(""), [mr, setMr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function saveWords() {
		setBusy(true);
		const { error } = await supabase.from("businesses").update({ hidden_tag_ids: hidden }).eq("id", biz.id);
		setBusy(false);
		if (error) {
			toast.error("Couldn't save words.");
			return;
		}
		toast.success("Words saved");
		onSaved();
		onChange();
	}
	async function addWord(e) {
		e.preventDefault();
		if (!en.trim()) {
			toast.error("English word is required.");
			return;
		}
		const { error } = await supabase.from("tags").insert({
			business_id: biz.id,
			label_en: en.trim(),
			label_hi: hi.trim() || null,
			label_mr: mr.trim() || null,
			sort_order: 100 + custom.length
		});
		if (error) {
			toast.error("Couldn't add word.");
			return;
		}
		setEn("");
		setHi("");
		setMr("");
		toast.success("Word added");
		onSaved();
		onChange();
	}
	async function remove(id) {
		const { error } = await supabase.from("tags").delete().eq("id", id);
		if (error) {
			toast.error("Couldn't remove word.");
			return;
		}
		toast.success("Word removed");
		onChange();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "card-premium animate-fade-up p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl text-navy",
				children: "Choose words"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Tap to show or hide words on your page."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: defaults.map((t, i) => {
					const on = !hidden.includes(t.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						"data-selected": on,
						className: "chip animate-chip",
						style: { animationDelay: `${i * 30}ms` },
						onClick: () => setHidden(on ? [...hidden, t.id] : hidden.filter((h) => h !== t.id)),
						children: [on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" }), t.label_en]
					}, t.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				className: "btn-gold mt-4",
				onClick: saveWords,
				disabled: busy,
				children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), "Save words"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-8 text-lg text-navy",
				children: "Your own words"
			}),
			custom.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: "No custom words yet — add something special about your shop."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-wrap gap-2",
				children: custom.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "chip",
					"data-selected": "true",
					children: [
						t.label_en,
						t.label_hi && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							lang: "hi",
							className: "opacity-70",
							children: ["· ", t.label_hi]
						}),
						t.label_mr && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							lang: "mr",
							className: "opacity-70",
							children: ["· ", t.label_mr]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => remove(t.id),
							"aria-label": `Remove ${t.label_en}`,
							className: "ml-1 hover:text-destructive",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
						})
					]
				}, t.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: addWord,
				className: "mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "input-ivory",
						placeholder: "English (required)",
						value: en,
						onChange: (e) => setEn(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "input-ivory",
						lang: "hi",
						placeholder: "हिंदी (optional)",
						value: hi,
						onChange: (e) => setHi(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "input-ivory",
						lang: "mr",
						placeholder: "मराठी (optional)",
						value: mr,
						onChange: (e) => setMr(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "btn-outline",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), "Add"]
					})
				]
			})
		]
	});
}
//#endregion
export { Dashboard as component };
