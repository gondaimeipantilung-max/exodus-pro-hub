import { Link, useRouterState } from "@tanstack/react-router";
import { Home, ListOrdered, User, ShieldCheck, Bell } from "lucide-react";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";

export function Layout({ children }: { children: ReactNode }) {
  const settings = useStore((s) => s.settings);
  const session = useStore((s) => s.session);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const navItems = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/orders", icon: ListOrdered, label: "Orders" },
    { to: "/account", icon: User, label: "Account" },
    { to: "/admin", icon: ShieldCheck, label: "Admin" },
  ] as const;

  return (
    <div className="min-h-screen pb-24">
      {/* Top bar */}
      <header className="sticky top-0 z-40 glass-strong">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            {settings.logo ? (
              <img src={settings.logo} alt="logo" className="h-9 w-9 rounded-xl object-cover ring-1 ring-white/10" />
            ) : (
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl brand-gradient shadow-glow">
                <span className="font-display text-sm font-black text-primary-foreground">EX</span>
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold tracking-tight">{settings.brandName}</div>
              <div className="truncate text-[10px] text-muted-foreground">{settings.tagline}</div>
            </div>
          </Link>
          <button className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl glass">
            <Bell className="h-4 w-4" />
            {session?.type === "admin" && (
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-orange shadow-glow" />
            )}
          </button>
        </div>
        {settings.announcement && (
          <div className="border-t border-white/5 bg-orange/10 px-4 py-1.5 text-center text-[11px] font-medium text-orange">
            {settings.announcement}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-4">{children}</main>

      <Footer />

      {/* Bottom tab */}
      <nav className="fixed bottom-3 left-1/2 z-40 -translate-x-1/2 px-3">
        <div className="glass-strong flex items-center gap-1 rounded-2xl px-2 py-1.5 shadow-glow">
          {navItems.map(({ to, icon: Icon, label }) => {
            const active = pathname === to || (to !== "/" && pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                className={`flex min-w-[64px] flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] transition-all ${
                  active ? "bg-orange/15 text-orange" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function Footer() {
  const settings = useStore((s) => s.settings);
  return (
    <footer className="mx-auto mt-12 max-w-6xl px-4 pb-6">
      <div className="glass rounded-2xl p-6">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <div className="font-display text-lg font-bold">{settings.brandName}</div>
            <p className="mt-2 text-xs text-muted-foreground">{settings.tagline}</p>
          </div>
          <div className="text-xs">
            <div className="mb-2 font-semibold">Contact</div>
            <div className="space-y-1 text-muted-foreground">
              <div>📧 {settings.email}</div>
              <div>💬 {settings.whatsapp}</div>
            </div>
          </div>
          <div className="text-xs">
            <div className="mb-2 font-semibold">Follow</div>
            <div className="flex flex-wrap gap-2">
              {settings.instagram && <a href={settings.instagram} className="rounded-lg glass px-3 py-1">Instagram</a>}
              {settings.facebook && <a href={settings.facebook} className="rounded-lg glass px-3 py-1">Facebook</a>}
              {settings.youtube && <a href={settings.youtube} className="rounded-lg glass px-3 py-1">YouTube</a>}
            </div>
          </div>
        </div>
        <div className="mt-6 border-t border-white/5 pt-4 text-center text-[11px] text-muted-foreground">
          © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
