import { r as __toESM } from "../_runtime.mjs";
import { a as AlertDialogDescription$1, c as AlertDialogTitle$1, d as DialogContent$1, f as DialogDescription$1, h as DialogTitle$1, i as AlertDialogContent$1, l as Dialog$1, m as DialogPortal$1, n as AlertDialogAction$1, o as AlertDialogOverlay$1, p as DialogOverlay$1, r as AlertDialogCancel$1, s as AlertDialogPortal$1, t as AlertDialog$1, u as DialogClose } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as supabase } from "./client-iHwz0hsX.mjs";
import { _ as require_jsx_runtime, u as Slot, v as require_react } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { D as Download, E as ExternalLink, P as ArrowUpDown, S as LoaderCircle, h as Pencil, i as Trash2, l as Search, n as X } from "../_libs/lucide-react.mjs";
import { r as Skeleton } from "./brand-CYj3EWBD.mjs";
import { t as AppHeader } from "./app-header-DtG9QyqW.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { r as isValidGoogleUrl, t as SLUG_RE } from "./review-D0ygz3mS.mjs";
import { i as isExpired, n as PLAN_LABEL } from "./contact-D7ec2902.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as SwitchThumb, t as Switch$1 } from "../_libs/@radix-ui/react-switch+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-BlByqk0g.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Switch = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
	className: cn("peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input", className),
	...props,
	ref,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchThumb, { className: cn("pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0") })
}));
Switch.displayName = Switch$1.displayName;
var Dialog = Dialog$1;
var DialogPortal = DialogPortal$1;
var DialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, {
	ref,
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props
}));
DialogOverlay.displayName = DialogOverlay$1.displayName;
var DialogContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	})]
})] }));
DialogContent.displayName = DialogContent$1.displayName;
var DialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-1.5 text-center sm:text-left", className),
	...props
});
DialogHeader.displayName = "DialogHeader";
var DialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
DialogFooter.displayName = "DialogFooter";
var DialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold leading-none tracking-tight", className),
	...props
}));
DialogTitle.displayName = DialogTitle$1.displayName;
var DialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
DialogDescription.displayName = DialogDescription$1.displayName;
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
			destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
			outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
			secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
			ghost: "hover:bg-accent hover:text-accent-foreground",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-9 px-4 py-2",
			sm: "h-8 rounded-md px-3 text-xs",
			lg: "h-10 rounded-md px-8",
			icon: "h-9 w-9"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
var AlertDialog = AlertDialog$1;
var AlertDialogPortal = AlertDialogPortal$1;
var AlertDialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogOverlay$1, {
	className: cn("fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
AlertDialogOverlay.displayName = AlertDialogOverlay$1.displayName;
var AlertDialogContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg", className),
	...props
})] }));
AlertDialogContent.displayName = AlertDialogContent$1.displayName;
var AlertDialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
AlertDialogHeader.displayName = "AlertDialogHeader";
var AlertDialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
AlertDialogFooter.displayName = "AlertDialogFooter";
var AlertDialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold", className),
	...props
}));
AlertDialogTitle.displayName = AlertDialogTitle$1.displayName;
var AlertDialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
AlertDialogDescription.displayName = AlertDialogDescription$1.displayName;
var AlertDialogAction = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction$1, {
	ref,
	className: cn(buttonVariants(), className),
	...props
}));
AlertDialogAction.displayName = AlertDialogAction$1.displayName;
var AlertDialogCancel = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel$1, {
	ref,
	className: cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className),
	...props
}));
AlertDialogCancel.displayName = AlertDialogCancel$1.displayName;
function Admin() {
	const [rows, setRows] = (0, import_react.useState)(null);
	const [q, setQ] = (0, import_react.useState)("");
	const [sort, setSort] = (0, import_react.useState)({
		k: "created_at",
		dir: -1
	});
	const [edit, setEdit] = (0, import_react.useState)(null);
	const [del, setDel] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		const { data, error } = await supabase.rpc("admin_businesses_v2");
		if (error) {
			toast.error("Couldn't load businesses.");
			setRows([]);
			return;
		}
		setRows((data ?? []).map((r) => ({
			...r,
			scans: Number(r.scans),
			copies: Number(r.copies),
			clicks: Number(r.clicks)
		})));
	}, []);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const view = (0, import_react.useMemo)(() => {
		const s = q.toLowerCase();
		return (rows ?? []).filter((r) => [
			r.name,
			r.slug,
			r.owner_email ?? ""
		].some((v) => v.toLowerCase().includes(s))).sort((a, b) => {
			const x = a[sort.k] ?? "", y = b[sort.k] ?? "";
			return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
		});
	}, [
		rows,
		q,
		sort
	]);
	const totals = (0, import_react.useMemo)(() => (rows ?? []).reduce((t, r) => ({
		b: t.b + 1,
		s: t.s + r.scans,
		c: t.c + r.copies,
		k: t.k + r.clicks
	}), {
		b: 0,
		s: 0,
		c: 0,
		k: 0
	}), [rows]);
	async function toggle(r) {
		const { error } = await supabase.from("businesses").update({ is_active: !r.is_active }).eq("id", r.id);
		if (error) {
			toast.error("Couldn't update status.");
			return;
		}
		toast.success(r.is_active ? "Business deactivated" : "Business activated");
		load();
	}
	async function confirmDelete() {
		if (!del) return;
		const { error } = await supabase.from("businesses").delete().eq("id", del.id);
		setDel(null);
		if (error) {
			toast.error("Couldn't delete.");
			return;
		}
		toast.success("Business deleted");
		load();
	}
	function exportCsv() {
		const head = [
			"Name",
			"Owner email",
			"Slug",
			"Scans",
			"Copies",
			"Google clicks",
			"Status",
			"Plan",
			"Expires",
			"Created"
		];
		const esc = (v) => `"${String(v ?? "").replace(/"/g, "\"\"")}"`;
		const lines = [head, ...view.map((r) => [
			r.name,
			r.owner_email,
			r.slug,
			r.scans,
			r.copies,
			r.clicks,
			r.is_active ? "Active" : "Inactive",
			r.plan,
			r.plan_expires_at.slice(0, 10),
			r.created_at.slice(0, 10)
		])].map((l) => l.map(esc).join(","));
		const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
		const a = document.createElement("a");
		a.href = url;
		a.download = "reviewboost-businesses.csv";
		a.click();
		URL.revokeObjectURL(url);
	}
	const Th = ({ k, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
		className: "px-3 py-3 text-left font-medium",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			className: "inline-flex items-center gap-1 hover:text-navy",
			onClick: () => setSort({
				k,
				dir: sort.k === k ? -sort.dir : 1
			}),
			children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpDown, { className: "h-3 w-3" })]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-7xl space-y-6 px-5 py-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "animate-fade-up text-4xl text-navy",
						children: "Admin"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-4 md:grid-cols-4",
						children: [
							["Businesses", totals.b],
							["Scans", totals.s],
							["Copies", totals.c],
							["Google clicks", totals.k]
						].map(([l, v], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "card-premium animate-fade-up p-5",
							style: { animationDelay: `${i * 60}ms` },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: l
							}), rows ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-serif text-4xl text-navy",
								children: v
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "mt-2 h-10 w-20" })]
						}, l))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "card-premium p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-3 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "input-ivory !pl-9",
									placeholder: "Search name, slug or email",
									value: q,
									onChange: (e) => setQ(e.target.value)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "btn-gold",
								onClick: exportCsv,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), "Export CSV"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 overflow-x-auto",
							children: !rows ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: [
									0,
									1,
									2
								].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12" }, i))
							}) : view.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "py-12 text-center text-muted-foreground",
								children: "No businesses found."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "text-muted-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-b border-border",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
												k: "name",
												children: "Name"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
												k: "owner_email",
												children: "Owner"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
												k: "slug",
												children: "Slug"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
												k: "scans",
												children: "Scans"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
												k: "copies",
												children: "Copies"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
												k: "clicks",
												children: "Clicks"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
												k: "is_active",
												children: "Status"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
												k: "plan",
												children: "Plan"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
												k: "plan_expires_at",
												children: "Expires"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
												k: "created_at",
												children: "Created"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
										]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: view.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-b border-border/60 last:border-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3 font-medium text-navy",
											children: r.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3",
											children: r.owner_email
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3 text-muted-foreground",
											children: r.slug
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3",
											children: r.scans
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3",
											children: r.copies
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3",
											children: r.clicks
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
													checked: r.is_active,
													onCheckedChange: () => toggle(r),
													"aria-label": "Active"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs",
													children: r.is_active ? "Active" : "Off"
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3",
											children: PLAN_LABEL[r.plan] ?? r.plan
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 whitespace-nowrap",
												children: [new Date(r.plan_expires_at).toLocaleDateString(), isExpired(r.plan_expires_at) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "rounded-full bg-destructive px-2 py-0.5 text-xs font-semibold text-destructive-foreground",
													children: "Expired"
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3 text-muted-foreground",
											children: new Date(r.created_at).toLocaleDateString()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
														href: `/r/${r.slug}`,
														target: "_blank",
														rel: "noreferrer",
														className: "btn-outline !p-2",
														"aria-label": "Open page",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														className: "btn-outline !p-2",
														onClick: () => setEdit(r),
														"aria-label": "Edit",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														className: "btn-outline !p-2 hover:text-destructive",
														onClick: () => setDel(r),
														"aria-label": "Delete",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
													})
												]
											})
										})
									]
								}, r.id)) })]
							})
						})]
					})
				]
			}),
			edit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditDialog, {
				row: edit,
				onClose: () => setEdit(null),
				onSaved: () => {
					setEdit(null);
					load();
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!del,
				onOpenChange: (o) => !o && setDel(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, {
					className: "rounded-3xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, {
						className: "font-serif text-navy",
						children: [
							"Delete ",
							del?.name,
							"?"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "This removes the business, its words and all its stats. This can't be undone." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
						className: "rounded-full",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
						onClick: confirmDelete,
						className: "rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90",
						children: "Delete"
					})] })]
				})
			})
		]
	});
}
function EditDialog({ row, onClose, onSaved }) {
	const [name, setName] = (0, import_react.useState)(row.name);
	const [slug, setSlug] = (0, import_react.useState)(row.slug);
	const [url, setUrl] = (0, import_react.useState)(row.google_review_url);
	const [plan, setPlan] = (0, import_react.useState)(row.plan);
	const [exp, setExp] = (0, import_react.useState)(row.plan_expires_at.slice(0, 10));
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function save() {
		if (!exp) {
			toast.error("Please choose an expiry date.");
			return;
		}
		if (!name.trim()) {
			toast.error("Name is required.");
			return;
		}
		if (!SLUG_RE.test(slug)) {
			toast.error("Slug: lowercase letters, numbers and hyphens only.");
			return;
		}
		if (!isValidGoogleUrl(url)) {
			toast.error("Google link must start with https://g.page/, https://search.google.com/ or https://maps.app.goo.gl/");
			return;
		}
		setBusy(true);
		const { data: free } = await supabase.rpc("slug_available", {
			_slug: slug,
			_exclude: row.id
		});
		if (!free) {
			setBusy(false);
			toast.error("That slug is taken.");
			return;
		}
		const { error } = await supabase.from("businesses").update({
			name: name.trim(),
			slug,
			google_review_url: url.trim(),
			plan,
			plan_expires_at: (/* @__PURE__ */ new Date(`${exp}T23:59:59`)).toISOString()
		}).eq("id", row.id);
		setBusy(false);
		if (error) {
			toast.error("Couldn't save.");
			return;
		}
		toast.success("Business updated");
		onSaved();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "rounded-3xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "font-serif text-navy",
				children: "Edit business"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "input-ivory",
						value: name,
						onChange: (e) => setName(e.target.value),
						placeholder: "Name"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "input-ivory",
						value: slug,
						onChange: (e) => setSlug(e.target.value.toLowerCase()),
						placeholder: "slug"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "input-ivory",
						value: url,
						onChange: (e) => setUrl(e.target.value),
						placeholder: "Google review link"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: ["Plan", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "input-ivory mt-1",
								value: plan,
								onChange: (e) => setPlan(e.target.value),
								children: Object.keys(PLAN_LABEL).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: p,
									children: PLAN_LABEL[p]
								}, p))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: ["Expires on", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								className: "input-ivory mt-1",
								value: exp,
								onChange: (e) => setExp(e.target.value)
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "btn-gold w-full",
						onClick: save,
						disabled: busy,
						children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), "Save"]
					})
				]
			})]
		})
	});
}
//#endregion
export { Admin as component };
