import { r as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-iHwz0hsX.mjs";
import { _ as require_jsx_runtime, v as require_react } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { b as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { A as ChevronDown, C as LayoutDashboard, N as Camera, S as LoaderCircle, i as Trash2, j as Check, n as X, r as UserRound, s as Shield, t as ZoomIn, x as LogOut } from "../_libs/lucide-react.mjs";
import { n as Logo } from "./brand-CYj3EWBD.mjs";
import { n as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { t as src_default } from "../_libs/react-easy-crop.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app-header-DtG9QyqW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BUCKET = "user-avatars";
var MAX_SIZE = 2097152;
var ALLOWED_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp"
];
async function getCroppedImage(imageSrc, area) {
	const image = new Image();
	image.src = imageSrc;
	await new Promise((resolve, reject) => {
		image.onload = () => resolve();
		image.onerror = () => reject(/* @__PURE__ */ new Error("Could not load image."));
	});
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(area.width);
	canvas.height = Math.round(area.height);
	const context = canvas.getContext("2d");
	if (!context) throw new Error("Could not crop this image.");
	context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (blob) resolve(blob);
			else reject(/* @__PURE__ */ new Error("Could not create the cropped image."));
		}, "image/jpeg", .9);
	});
}
function AppHeader() {
	const navigate = useNavigate();
	const qc = useQueryClient();
	const fileInput = (0, import_react.useRef)(null);
	const [admin, setAdmin] = (0, import_react.useState)(false);
	const [userName, setUserName] = (0, import_react.useState)("My profile");
	const [email, setEmail] = (0, import_react.useState)("");
	const [avatarUrl, setAvatarUrl] = (0, import_react.useState)("");
	const [avatarPath, setAvatarPath] = (0, import_react.useState)("");
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const [selectedImage, setSelectedImage] = (0, import_react.useState)(null);
	const [crop, setCrop] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const [zoom, setZoom] = (0, import_react.useState)(1);
	const [croppedAreaPixels, setCroppedAreaPixels] = (0, import_react.useState)(null);
	const loadProfile = (0, import_react.useCallback)(async () => {
		const { data: { user }, error } = await supabase.auth.getUser();
		if (error || !user) {
			setUserName("My profile");
			setEmail("");
			setAvatarUrl("");
			setAvatarPath("");
			setAdmin(false);
			return;
		}
		setEmail(user.email ?? "");
		setUserName(user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "My profile");
		const path = user.user_metadata?.avatar_path;
		if (typeof path === "string" && path.startsWith(`${user.id}/`)) {
			setAvatarPath(path);
			const { data, error: urlError } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
			setAvatarUrl(!urlError && data?.signedUrl ? data.signedUrl : "");
		} else {
			setAvatarPath("");
			setAvatarUrl("");
		}
		const { data: roles } = await supabase.from("user_roles").select("role");
		setAdmin(!!roles?.some((role) => role.role === "admin"));
	}, []);
	(0, import_react.useEffect)(() => {
		let active = true;
		const refreshProfile = async () => {
			if (active) await loadProfile();
		};
		refreshProfile();
		const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
			if (active) refreshProfile();
		});
		return () => {
			active = false;
			subscription.unsubscribe();
		};
	}, [loadProfile]);
	function cancelCrop() {
		if (selectedImage) URL.revokeObjectURL(selectedImage);
		setSelectedImage(null);
		setCroppedAreaPixels(null);
		setCrop({
			x: 0,
			y: 0
		});
		setZoom(1);
	}
	function changePhoto(file) {
		if (!file) return;
		setMessage("");
		if (!ALLOWED_TYPES.includes(file.type)) {
			setMessage("Choose a JPG, PNG, or WebP image.");
			if (fileInput.current) fileInput.current.value = "";
			return;
		}
		if (file.size > MAX_SIZE) {
			setMessage("Choose an image smaller than 2 MB.");
			if (fileInput.current) fileInput.current.value = "";
			return;
		}
		cancelCrop();
		const imageUrl = URL.createObjectURL(file);
		setSelectedImage(imageUrl);
		setCrop({
			x: 0,
			y: 0
		});
		setZoom(1);
		setCroppedAreaPixels(null);
	}
	async function uploadPhoto(file) {
		setUploading(true);
		setMessage("");
		let uploadedPath = "";
		try {
			const { data: { user }, error: userError } = await supabase.auth.getUser();
			if (userError || !user) throw new Error("Please sign in again.");
			const path = `${user.id}/avatar-${crypto.randomUUID()}.jpg`;
			const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, {
				contentType: "image/jpeg",
				upsert: false
			});
			if (uploadError) throw uploadError;
			uploadedPath = path;
			const { error: profileError } = await supabase.auth.updateUser({ data: { avatar_path: path } });
			if (profileError) throw profileError;
			const { data, error: urlError } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
			setAvatarPath(path);
			setAvatarUrl(!urlError && data?.signedUrl ? data.signedUrl : "");
			if (avatarPath && avatarPath !== path && avatarPath.startsWith(`${user.id}/`)) await supabase.storage.from(BUCKET).remove([avatarPath]);
			setMessage("Profile photo updated successfully.");
			return true;
		} catch (error) {
			if (uploadedPath) await supabase.storage.from(BUCKET).remove([uploadedPath]);
			setMessage(error instanceof Error ? error.message : "Could not upload your photo.");
			return false;
		} finally {
			setUploading(false);
			if (fileInput.current) fileInput.current.value = "";
		}
	}
	async function saveCrop() {
		if (!selectedImage || !croppedAreaPixels || uploading) return;
		try {
			const blob = await getCroppedImage(selectedImage, croppedAreaPixels);
			if (blob.size > MAX_SIZE) throw new Error("The cropped image is larger than 2 MB. Please zoom in or choose another photo.");
			if (await uploadPhoto(new File([blob], "profile-photo.jpg", { type: "image/jpeg" }))) cancelCrop();
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Could not crop the photo.");
		}
	}
	async function removePhoto() {
		setUploading(true);
		setMessage("");
		try {
			const { data: { user }, error: userError } = await supabase.auth.getUser();
			if (userError || !user) throw new Error("Please sign in again.");
			const oldPath = user.user_metadata?.avatar_path;
			const { error } = await supabase.auth.updateUser({ data: { avatar_path: null } });
			if (error) throw error;
			setAvatarPath("");
			setAvatarUrl("");
			if (typeof oldPath === "string" && oldPath.startsWith(`${user.id}/`)) {
				const { error: deleteError } = await supabase.storage.from(BUCKET).remove([oldPath]);
				if (deleteError) {
					setMessage("Photo removed from your profile, but its stored file could not be deleted.");
					return;
				}
			}
			setMessage("Profile photo removed.");
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Could not remove your photo.");
		} finally {
			setUploading(false);
		}
	}
	async function signOut() {
		setMenuOpen(false);
		await qc.cancelQueries();
		qc.clear();
		const { error } = await supabase.auth.signOut();
		if (error) {
			setMessage("Unable to sign out. Please try again.");
			return;
		}
		navigate({
			to: "/login",
			replace: true
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "relative z-50 bg-navy-hero",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { light: true }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "flex items-center gap-3 text-sm text-ivory/80 sm:gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/dashboard",
						className: "flex items-center gap-1 hover:text-gold-light",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: "Dashboard"
						})]
					}),
					admin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/admin",
						className: "flex items-center gap-1 hover:text-gold-light",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Admin" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-label": "Open profile menu",
							"aria-expanded": menuOpen,
							onClick: () => {
								setMenuOpen((open) => !open);
								setMessage("");
							},
							className: "flex items-center gap-1.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-yellow-400 bg-yellow-500 font-semibold text-slate-950",
								children: avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarUrl,
									alt: "Profile",
									className: "h-full w-full object-cover"
								}) : (userName[0] || "U").toUpperCase()
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4" })]
						}), menuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute right-0 top-12 z-[100] w-72 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-amber-100 text-amber-900",
										children: avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: avatarUrl,
											alt: "Profile",
											className: "h-full w-full object-cover"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-6 w-6" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate font-semibold",
											children: userName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate text-xs text-slate-500",
											children: email
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-4 border-t border-slate-200" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: fileInput,
									type: "file",
									accept: "image/jpeg,image/png,image/webp",
									className: "hidden",
									onChange: (event) => {
										changePhoto(event.target.files?.[0]);
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: uploading,
									onClick: () => fileInput.current?.click(),
									className: "flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-amber-50 disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-4 w-4" }), "Change profile photo"]
								}),
								avatarUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: uploading,
									onClick: () => void removePhoto(),
									className: "flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50",
									children: [uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" }), "Remove photo"]
								}),
								message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: "status",
									className: "mt-2 break-words text-xs text-slate-600",
									children: message
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-3 border-t border-slate-200" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void signOut(),
									className: "flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-100",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), "Sign out"]
								})
							]
						})]
					})
				]
			})]
		}), selectedImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "crop-title",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-lg overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "crop-title",
							className: "text-lg font-semibold",
							children: "Crop profile photo"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: uploading,
							onClick: cancelCrop,
							"aria-label": "Cancel crop",
							className: "rounded-full p-2 hover:bg-slate-100 disabled:opacity-50",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative h-80 w-full bg-slate-950",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(src_default, {
							image: selectedImage,
							crop,
							zoom,
							aspect: 1,
							cropShape: "round",
							showGrid: false,
							onCropChange: setCrop,
							onZoomChange: setZoom,
							onCropComplete: (_, areaPixels) => {
								setCroppedAreaPixels(areaPixels);
							}
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "h-5 w-5" }),
									"Zoom",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										min: 1,
										max: 3,
										step: .1,
										value: zoom,
										disabled: uploading,
										onChange: (event) => setZoom(Number(event.target.value)),
										className: "flex-1 accent-yellow-500"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Drag to reposition your image. Adjust the zoom until the area you want fits inside the circle."
							}),
							message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "status",
								className: "break-words text-sm text-red-600",
								children: message
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: uploading,
									onClick: cancelCrop,
									className: "rounded-lg border px-4 py-2 text-sm disabled:opacity-50",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !croppedAreaPixels || uploading,
									onClick: () => void saveCrop(),
									className: "flex items-center gap-2 rounded-lg bg-yellow-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50",
									children: [uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), uploading ? "Saving..." : "Crop and save"]
								})]
							})
						]
					})
				]
			})
		})]
	});
}
//#endregion
export { AppHeader as t };
