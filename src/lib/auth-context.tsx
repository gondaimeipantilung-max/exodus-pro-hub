// Auth context: wraps the app, exposes the current Supabase user + role.
// Role is looked up from the user_roles table.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";

type Role = "admin" | "customer" | null;

interface AuthCtx {
  user: User | null;
  role: Role;
  loading: boolean;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthCtx>({ user: null, role: null, loading: true, signOut: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role>(null);
  const [loading, setLoading] = useState(true);
  const qc = useQueryClient();

  useEffect(() => {
    let mounted = true;

    const loadRole = async (uid: string): Promise<Role> => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", uid).maybeSingle();
      return (data?.role as Role) ?? "customer";
    };

    // Initial session load
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) setRole(await loadRole(u.id));
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        // Defer role fetch to avoid deadlocks
        setTimeout(async () => {
          const r = await loadRole(u.id);
          if (mounted) setRole(r);
        }, 0);
      } else {
        setRole(null);
      }
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        if (event !== "SIGNED_OUT") qc.invalidateQueries();
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [qc]);

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
  };

  return <Ctx.Provider value={{ user, role, loading, signOut }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  return useContext(Ctx);
}
