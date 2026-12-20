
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
  Store,
  QrCode,
  MessageSquare,
  BarChart3,
  Crown,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "./brand";
import { Button } from "@/components/ui/button";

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

export function AppHeader({ panel = "owner" }: { panel?: "owner" | "admin" }) {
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
      user.user_metadata?.["full_name"] ||
        user.user_metadata?.["name"] ||
        user.email?.split("@")[0] ||
        "My profile"
    );

    const path = user.user_metadata?.["avatar_path"];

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

      const oldPath = user.user_metadata?.["avatar_path"];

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
    <>
    <aside className="panel-sidebar" aria-label="Workspace sidebar">
      <div className="px-3"><Logo /><p className="mt-3 text-xs text-muted-foreground">{panel === "admin" ? "Administration" : "Business workspace"}</p></div>
      <nav className="space-y-1" aria-label="Workspace navigation">
        <p className="px-3 pb-2 text-xs font-medium uppercase text-muted-foreground">Workspace</p>
        <Link to="/dashboard" className="panel-nav" activeOptions={{ exact: true }}><LayoutDashboard className="h-4 w-4" />Business dashboard</Link>
        {admin && <Link to="/admin" className="panel-nav" activeOptions={{ exact: true }}><Shield className="h-4 w-4" />Super Admin</Link>}
      </nav>
      <nav className="space-y-1 border-t border-border pt-5" aria-label="Page sections">
        <p className="px-3 pb-2 text-xs font-medium uppercase text-muted-foreground">{panel === "admin" ? "Management" : "Your business"}</p>
        {panel === "admin" ? <a href="#businesses" className="panel-nav"><Store className="h-4 w-4" />All businesses</a> : <>
          <a href="#activity" className="panel-nav"><BarChart3 className="h-4 w-4" />Review activity</a>
          <a href="#shop-details" className="panel-nav"><Store className="h-4 w-4" />Shop details</a>
          <a href="#qr-code" className="panel-nav"><QrCode className="h-4 w-4" />QR code</a>
          <a href="#review-mode" className="panel-nav"><MessageSquare className="h-4 w-4" />Review mode &amp; words</a>
          <a href="#plan" className="panel-nav"><Crown className="h-4 w-4" />Your plan</a>
        </>}
      </nav>
      <div className="mt-auto border-t border-border px-3 pt-5"><p className="text-xs text-muted-foreground">Review Spark</p><p className="mt-1 text-xs font-medium">{panel === "admin" ? "Super Admin workspace" : "Business owner workspace"}</p></div>
    </aside>
    {panel === "owner" && (
      <nav className="mobile-nav" aria-label="Dashboard sections">
        <a href="#activity"><BarChart3 className="h-5 w-5" /><span>Activity</span></a>
        <a href="#shop-details"><Store className="h-5 w-5" /><span>Shop</span></a>
        <a href="#qr-code"><QrCode className="h-5 w-5" /><span>QR</span></a>
        <a href="#review-mode"><MessageSquare className="h-5 w-5" /><span>Reviews</span></a>
        <a href="#plan"><Crown className="h-5 w-5" /><span>Plan</span></a>
      </nav>
    )}
    <header className="panel-header">
      <div className="panel-header-inner mx-auto flex items-center justify-between gap-3">
        <Logo />

        <nav className="flex items-center gap-3 text-sm text-muted-foreground sm:gap-4">
          <Link
            to="/dashboard"
            className="flex items-center gap-1 hover:text-primary"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>

          {admin && (
            <Link
              to="/admin"
              className="flex items-center gap-1 hover:text-primary"
            >
              <Shield className="h-4 w-4" />
              <span>Admin</span>
            </Link>
          )}

          <div className="relative">
            <Button variant="ghost"
              type="button"
              aria-label="Open profile menu"
              aria-expanded={menuOpen}
              onClick={() => {
                setMenuOpen((open) => !open);
                setMessage("");
              }}
              className="flex items-center gap-1.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="panel-avatar flex h-10 w-10 items-center justify-center overflow-hidden rounded-full font-semibold">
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
            </Button>

            {menuOpen && (
              <div className="panel-profile-menu absolute right-0 top-12 z-[100] w-72 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-primary">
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
                    <p className="truncate text-xs text-muted-foreground">
                      {email}
                    </p>
                  </div>
                </div>

                <div className="my-4 border-t border-border" />

                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) => {
                    changePhoto(event.target.files?.[0]);
                  }}
                />

                <Button variant="ghost"
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInput.current?.click()}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-accent disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" />
                  Change profile photo
                </Button>

                {avatarUrl && (
                  <Button variant="ghost"
                    type="button"
                    disabled={uploading}
                    onClick={() => void removePhoto()}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-destructive hover:bg-muted disabled:opacity-50"
                  >
                    {uploading ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                    Remove photo
                  </Button>
                )}

                {message && (
                  <p
                    role="status"
                    className="mt-2 break-words text-xs text-muted-foreground"
                  >
                    {message}
                  </p>
                )}

                <div className="my-3 border-t border-border" />

                <Button variant="ghost"
                  type="button"
                  onClick={() => void signOut()}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-muted"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </Button>
              </div>
            )}
          </div>
        </nav>
      </div>

      {selectedImage && (
        <div
          className="panel-crop-overlay fixed inset-0 z-[200] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="crop-title"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-card text-foreground shadow-2xl">
            <div className="flex items-center justify-between border-b p-4">
              <h2 id="crop-title" className="text-lg font-semibold">
                Crop profile photo
              </h2>
              <Button variant="ghost"
                type="button"
                disabled={uploading}
                onClick={cancelCrop}
                aria-label="Cancel crop"
                className="rounded-full p-2 hover:bg-muted disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="relative h-80 w-full panel-crop-canvas">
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
                  className="flex-1 accent-primary"
                />
              </label>

              <p className="text-xs text-muted-foreground">
                Drag to reposition your image. Adjust the zoom until
                the area you want fits inside the circle.
              </p>

              {message && (
                <p role="status" className="break-words text-sm text-destructive">
                  {message}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <Button variant="ghost"
                  type="button"
                  disabled={uploading}
                  onClick={cancelCrop}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
                >
                  Cancel
                </Button>

                <Button variant="ghost"
                  type="button"
                  disabled={!croppedAreaPixels || uploading}
                  onClick={() => void saveCrop()}
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {uploading ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  {uploading ? "Saving..." : "Crop and save"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
    </>
  );
}
