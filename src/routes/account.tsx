import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon, Mail, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My Profile — EXODUS" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { user, role, loading, signOut } = useAuth();
  if (loading) return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;

  if (!user) {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <UserIcon className="mx-auto h-10 w-10 text-orange" />
        <h1 className="mt-3 font-display text-xl font-black">Welcome to EXODUS</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sign in or create an account to place orders and track them.</p>
        <Link to="/auth" className="mt-4 inline-flex items-center rounded-xl brand-gradient px-4 py-2 text-sm font-semibold text-primary-foreground shadow-glow">
          Sign in / Create account
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass rounded-3xl p-6">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-2xl brand-gradient text-2xl font-black text-primary-foreground">
            {(user.email ?? "U").slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="font-display text-xl font-bold">{user.email}</div>
            <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-orange/15 px-2 py-0.5 text-[10px] font-bold uppercase text-orange">
              <ShieldCheck className="h-3 w-3" /> {role ?? "customer"}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-2 text-sm">
          <div className="glass rounded-xl p-3 flex items-center gap-2"><Mail className="h-4 w-4 text-orange" /> {user.email}</div>
          <Link to="/orders" className="glass rounded-xl p-3 text-sm font-semibold hover:bg-white/5">My Orders</Link>
        </div>

        <Button variant="outline" className="mt-6 w-full" onClick={signOut}>
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </Button>
      </div>
    </div>
  );
}
