// Single login/signup page.
// After sign-in: admins are auto-redirected to /admin, customers to /.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — EXODUS" }] }),
  component: AuthPage,
});

function AuthPage() {
  const nav = useNavigate();
  const { user, role, loading } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);

  // Auto-redirect once we know the role
  useEffect(() => {
    if (loading || !user) return;
    if (role === "admin") nav({ to: "/admin" });
    else nav({ to: "/" });
  }, [loading, user, role, nav]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const redirectTo = `${window.location.origin}/`;
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: redirectTo, data: { full_name: fullName } },
        });
        if (error) throw error;
        toast.success("Account created — signed in");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          const isBadCreds = /invalid|credential|password/i.test(error.message);
          throw new Error(isBadCreds ? "Invalid email or password." : error.message);
        }
        toast.success("Signed in");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-background px-4 py-10">
      <div className="glass-strong w-full max-w-md rounded-3xl p-6 sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-white/15 bg-white/5 shadow-glow">
            <span className="font-display text-xs font-black tracking-widest text-neon">EXODUS</span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-black">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1 text-xs text-muted-foreground">EXODUS OFFICIAL STORE</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          {mode === "signup" && (
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Full name</Label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" className="mt-1 bg-surface" />
            </div>
          )}
          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Email</Label>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 bg-surface" />
          </div>
          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Password</Label>
            <Input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="mt-1 bg-surface" />
          </div>
          <Button type="submit" disabled={busy} className="w-full brand-gradient text-primary-foreground shadow-glow">
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {mode === "signin" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <div className="mt-5 text-center text-xs text-muted-foreground">
          {mode === "signin" ? (
            <>New here? <button onClick={() => setMode("signup")} className="font-semibold text-orange">Create an account</button></>
          ) : (
            <>Already have an account? <button onClick={() => setMode("signin")} className="font-semibold text-orange">Sign in</button></>
          )}
        </div>
      </div>
    </div>
  );
}
