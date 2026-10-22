import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/brand";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Review Spark" },
      { name: "description", content: "Sign in or create your Review Spark account." },
      { property: "og:title", content: "Sign in — Review Spark" },
      { property: "og:description", content: "Sign in or create your Review Spark account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function friendly(msg: string) {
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
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/dashboard", replace: true }); });
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { toast.error(friendly(error.message)); return; }
      toast.success("Welcome back!");
      navigate({ to: "/dashboard" });
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/dashboard` } });
      setBusy(false);
      if (error) { toast.error(friendly(error.message)); return; }
      if (data.session) { navigate({ to: "/dashboard" }); return; }
      setSent(true);
    }
  }

  return (
    <div className="bg-navy-hero flex min-h-screen flex-col items-center justify-center px-5 py-10">
      <Logo light />
      <div className="card-premium animate-fade-up mt-8 w-full max-w-md p-8 text-ink">
        {sent ? (
          <div className="text-center">
            <MailCheck className="mx-auto h-12 w-12 text-gold" />
            <h1 className="mt-4 text-2xl text-navy">Check your email</h1>
            <p className="mt-2 text-muted-foreground">We sent a confirmation link to <b>{email}</b>. Tap it to open your dashboard.</p>
            <button className="btn-outline mt-6" onClick={() => { setSent(false); setMode("in"); }}>Back to sign in</button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 rounded-full bg-muted p-1">
              {(["in", "up"] as const).map((m) => (
                <button key={m} onClick={() => setMode(m)} className={`rounded-full py-2 text-sm font-medium transition-all ${mode === m ? "bg-card text-navy shadow" : "text-muted-foreground"}`}>
                  {m === "in" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>
            <h1 className="mt-6 text-3xl text-navy">{mode === "in" ? "Welcome back" : "Start collecting reviews"}</h1>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <label className="block text-sm font-medium">Email
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-ivory mt-1.5" placeholder="you@shop.com" />
              </label>
              <label className="block text-sm font-medium">Password
                <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="input-ivory mt-1.5" placeholder="At least 6 characters" />
              </label>
              <button className="btn-gold w-full" disabled={busy}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}{mode === "in" ? "Sign in" : "Create account"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
