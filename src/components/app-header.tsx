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
    </header>
  );
}
