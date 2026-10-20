<<<<<<< HEAD
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { LogOut, Shield, LayoutDashboard } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "./brand";

export function AppHeader() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    supabase.from("user_roles").select("role").then(({ data }) => setAdmin(!!data?.some((r) => r.role === "admin")));
  }, []);
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  }
  return (
    <header className="bg-navy-hero">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo light />
        <nav className="flex items-center gap-4 text-sm text-ivory/80">
          <Link to="/dashboard" className="flex items-center gap-1 hover:text-gold-light"><LayoutDashboard className="h-4 w-4" />Dashboard</Link>
          {admin && <Link to="/admin" className="flex items-center gap-1 hover:text-gold-light"><Shield className="h-4 w-4" />Admin</Link>}
          <button onClick={signOut} className="flex items-center gap-1 hover:text-gold-light"><LogOut className="h-4 w-4" />Sign out</button>
        </nav>
      </div>
=======

import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import {
  LogOut,
  Shield,
  LayoutDashboard,
  Camera,
  ChevronDown,
  LoaderCircle,
  Trash2,
  UserRound,
  ZoomIn,
  X,
  Check,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "./brand";

const BUCKET = "user-avatars";
const MAX_SIZE = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

async function getCroppedImage(
  imageSrc: string,
  area: Area
): Promise<Blob> {
  const image = new Image();
  image.src = imageSrc;

  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Could not load image."));
  });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(area.width);
  canvas.height = Math.round(area.height);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not crop this image.");

  context.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    canvas.width,
    canvas.height
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not create the cropped image."));
      },
      "image/jpeg",
      0.9
    );
  });
}

export function AppHeader() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);

  const [admin, setAdmin] = useState(false);
  const [userName, setUserName] = useState("My profile");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarPath, setAvatarPath] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<Area | null>(null);

  const loadProfile = useCallback(async () => {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      setUserName("My profile");
      setEmail("");
      setAvatarUrl("");
      setAvatarPath("");
      setAdmin(false);
      return;
    }

    setEmail(user.email ?? "");
    setUserName(
      user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "My profile"
    );

    const path = user.user_metadata?.avatar_path;

    if (typeof path === "string" && path.startsWith(`${user.id}/`)) {
      setAvatarPath(path);

      const { data, error: urlError } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(path, 60 * 60);

      setAvatarUrl(!urlError && data?.signedUrl ? data.signedUrl : "");
    } else {
      setAvatarPath("");
      setAvatarUrl("");
    }

    const { data: roles } = await supabase
      .from("user_roles")
      .select("role");

    setAdmin(!!roles?.some((role) => role.role === "admin"));
  }, []);

  useEffect(() => {
    let active = true;

    const refreshProfile = async () => {
      if (active) await loadProfile();
    };

    void refreshProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      if (active) void refreshProfile();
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
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  }

  function changePhoto(file?: File) {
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
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  }

  async function uploadPhoto(file: File): Promise<boolean> {
    setUploading(true);
    setMessage("");

    let uploadedPath = "";

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please sign in again.");
      }

      const path = `${user.id}/avatar-${crypto.randomUUID()}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: "image/jpeg",
          upsert: false,
        });

      if (uploadError) throw uploadError;
      uploadedPath = path;

      const { error: profileError } = await supabase.auth.updateUser({
        data: { avatar_path: path },
      });

      if (profileError) throw profileError;

      const { data, error: urlError } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(path, 60 * 60);

      setAvatarPath(path);
      setAvatarUrl(!urlError && data?.signedUrl ? data.signedUrl : "");

      // Delete the previous image after the new profile path is saved.
      if (avatarPath && avatarPath !== path &&
          avatarPath.startsWith(`${user.id}/`)) {
        await supabase.storage.from(BUCKET).remove([avatarPath]);
      }

      setMessage("Profile photo updated successfully.");
      return true;
    } catch (error) {
      // Clean up a newly uploaded file if saving its profile path failed.
      if (uploadedPath) {
        await supabase.storage.from(BUCKET).remove([uploadedPath]);
      }

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not upload your photo."
      );
      return false;
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function saveCrop() {
    if (!selectedImage || !croppedAreaPixels || uploading) return;

    try {
      const blob = await getCroppedImage(
        selectedImage,
        croppedAreaPixels
      );

      if (blob.size > MAX_SIZE) {
        throw new Error(
          "The cropped image is larger than 2 MB. Please zoom in or choose another photo."
        );
      }

      const croppedFile = new File([blob], "profile-photo.jpg", {
        type: "image/jpeg",
      });

      const success = await uploadPhoto(croppedFile);

      if (success) cancelCrop();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not crop the photo."
      );
    }
  }

  async function removePhoto() {
    setUploading(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please sign in again.");
      }

      const oldPath = user.user_metadata?.avatar_path;

      const { error } = await supabase.auth.updateUser({
        data: { avatar_path: null },
      });

      if (error) throw error;

      setAvatarPath("");
      setAvatarUrl("");

      if (
        typeof oldPath === "string" &&
        oldPath.startsWith(`${user.id}/`)
      ) {
        const { error: deleteError } = await supabase.storage
          .from(BUCKET)
          .remove([oldPath]);

        if (deleteError) {
          setMessage(
            "Photo removed from your profile, but its stored file could not be deleted."
          );
          return;
        }
      }

      setMessage("Profile photo removed.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not remove your photo."
      );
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

    navigate({ to: "/login", replace: true });
  }

  return (
    <header className="relative z-50 bg-navy-hero">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4">
        <Logo light />

        <nav className="flex items-center gap-3 text-sm text-ivory/80 sm:gap-4">
          <Link
            to="/dashboard"
            className="flex items-center gap-1 hover:text-gold-light"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>

          {admin && (
            <Link
              to="/admin"
              className="flex items-center gap-1 hover:text-gold-light"
            >
              <Shield className="h-4 w-4" />
              <span>Admin</span>
            </Link>
          )}

          <div className="relative">
            <button
              type="button"
              aria-label="Open profile menu"
              aria-expanded={menuOpen}
              onClick={() => {
                setMenuOpen((open) => !open);
                setMessage("");
              }}
              className="flex items-center gap-1.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
            >
              <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-yellow-400 bg-yellow-500 font-semibold text-slate-950">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (userName[0] || "U").toUpperCase()
                )}
              </span>
              <ChevronDown className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-12 z-[100] w-72 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-amber-100 text-amber-900">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound className="h-6 w-6" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold">{userName}</p>
                    <p className="truncate text-xs text-slate-500">
                      {email}
                    </p>
                  </div>
                </div>

                <div className="my-4 border-t border-slate-200" />

                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) => {
                    changePhoto(event.target.files?.[0]);
                  }}
                />

                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInput.current?.click()}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-amber-50 disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" />
                  Change profile photo
                </button>

                {avatarUrl && (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => void removePhoto()}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {uploading ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                    Remove photo
                  </button>
                )}

                {message && (
                  <p
                    role="status"
                    className="mt-2 break-words text-xs text-slate-600"
                  >
                    {message}
                  </p>
                )}

                <div className="my-3 border-t border-slate-200" />

                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-100"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="crop-title"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b p-4">
              <h2 id="crop-title" className="text-lg font-semibold">
                Crop profile photo
              </h2>
              <button
                type="button"
                disabled={uploading}
                onClick={cancelCrop}
                aria-label="Cancel crop"
                className="rounded-full p-2 hover:bg-slate-100 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative h-80 w-full bg-slate-950">
              <Cropper
                image={selectedImage}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, areaPixels) => {
                  setCroppedAreaPixels(areaPixels);
                }}
              />
            </div>

            <div className="space-y-4 p-5">
              <label className="flex items-center gap-3 text-sm">
                <ZoomIn className="h-5 w-5" />
                Zoom
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  disabled={uploading}
                  onChange={(event) =>
                    setZoom(Number(event.target.value))
                  }
                  className="flex-1 accent-yellow-500"
                />
              </label>

              <p className="text-xs text-slate-500">
                Drag to reposition your image. Adjust the zoom until
                the area you want fits inside the circle.
              </p>

              {message && (
                <p role="status" className="break-words text-sm text-red-600">
                  {message}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={cancelCrop}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={!croppedAreaPixels || uploading}
                  onClick={() => void saveCrop()}
                  className="flex items-center gap-2 rounded-lg bg-yellow-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50"
                >
                  {uploading ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  {uploading ? "Saving..." : "Crop and save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
>>>>>>> master
    </header>
  );
}
