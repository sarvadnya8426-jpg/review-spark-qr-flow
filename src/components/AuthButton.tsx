
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import { UserRound } from "lucide-react";

const BUCKET = "user-avatars";

export default function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const loadAvatar = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setAvatarUrl("");
      return;
    }

    const path = currentUser.user_metadata?.["avatar_path"];

    if (
      typeof path !== "string" ||
      !path.startsWith(`${currentUser.id}/`)
    ) {
      setAvatarUrl("");
      return;
    }

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(path, 60 * 60);

    setAvatarUrl(!error && data?.signedUrl ? data.signedUrl : "");
  }, []);

  useEffect(() => {
    let active = true;

    const applyUser = async (currentUser: User | null) => {
      if (!active) return;

      setUser(currentUser);
      await loadAvatar(currentUser);

      if (active) setLoading(false);
    };

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        if (active) setLoading(false);
        return;
      }

      void applyUser(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      const currentUser = session?.user ?? null;
      setUser(currentUser);

      // Defer storage work until the auth callback has completed.
      window.setTimeout(() => {
        if (active) void loadAvatar(currentUser);
      }, 0);

      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadAvatar]);

  const signOut = async () => {
    setMenuOpen(false);

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Sign out failed:", error.message);
      return;
    }

    setUser(null);
    setAvatarUrl("");
    navigate({ to: "/" });
  };

  if (loading) {
    return <div className="h-10 w-24" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <Link
        to="/login"
        className="text-sm font-medium hover:text-[#E6C766]"
      >
        Sign in
      </Link>
    );
  }

  const initial = (
    user.user_metadata?.["full_name"] ||
    user.user_metadata?.["name"] ||
    user.email ||
    "U"
  )
    .charAt(0)
    .toUpperCase();

  return (
    <div className="relative flex items-center gap-3">
      <Link
        to="/dashboard"
        className="text-sm font-medium hover:text-[#E6C766]"
      >
        Dashboard
      </Link>

      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label="Open profile menu"
        aria-expanded={menuOpen}
        title={user.email ?? "Profile"}
        className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E6C766] bg-gradient-to-br from-[#E6C766] to-[#C9A227] font-semibold text-[#0B1B34] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C766]"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Your profile"
            className="h-full w-full object-cover"
          />
        ) : (
          initial
        )}
      </button>

      <button
        type="button"
        onClick={signOut}
        className="text-sm opacity-80 hover:opacity-100"
      >
        Sign out
      </button>

      {menuOpen && (
        <div className="absolute right-0 top-12 z-[100] w-64 rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-xl">
          <div className="flex items-center gap-3 p-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-amber-100">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Your profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound className="h-5 w-5" />
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user.user_metadata?.["full_name"] ||
                  user.user_metadata?.["name"] ||
                  "My profile"}
              </p>
              <p className="truncate text-xs text-slate-500">
                {user.email}
              </p>
            </div>
          </div>

          <div className="my-2 border-t border-slate-200" />

          <Link
            to="/dashboard"
            onClick={() => setMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm hover:bg-amber-50"
          >
            Open dashboard
          </Link>

          <button
            type="button"
            onClick={() => void signOut()}
            className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-amber-50"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
