// New customer top bar with hamburger drawer + bottom nav + floating WhatsApp.
// No admin link is ever shown to the public — admins reach /admin directly
// after signing in on /auth.
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home, ListOrdered, User as UserIcon, Wallet, Menu, X, Bell,
  MapPin, Trophy, RefreshCcw, FileText, ShieldQuestion, Mail, MessageCircle,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useSiteSettings } from "@/lib/db";
import { useAuth } from "@/lib/auth-context";

export function Layout({ children }: { children: ReactNode }) {
  const { data: settings } = useSiteSettings();
  const { user } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [drawerOpen, setDrawerOpen] = useState(false);

  const bottomNav = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/orders", icon: ListOrdered, label: "Orders" },
    { to: "/wallet", icon: Wallet, label: "Wallet" },
    { to: "/account", icon: UserIcon, label: "Profile" },
  ] as const;

  const brand = settings?.brand_name ?? "EXODUS OFFICIAL STORE";
  const tagline = settings?.tagline ?? "Game on, level up!";
  const waNumber = settings?.whatsapp ?? "";

  return (
    <div className="min-h-screen pb-24">
      {/* Top bar */}
      <header className="sticky top-0 z-40 glass-strong">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <button
            onClick={() => setDrawerOpen(true)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="flex min-w-0 items-center gap-2">
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt="logo" className="h-9 w-9 rounded-xl object-cover ring-1 ring-white/10" />
            ) : (
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl brand-gradient shadow-glow">
                <span className="font-display text-sm font-black text-primary-foreground">EX</span>
              </div>
            )}
            <div className="hidden min-w-0 sm:block">
              <div className="truncate font-display text-sm font-bold tracking-tight">{brand}</div>
              <div className="truncate text-[10px] text-muted-foreground">{tagline}</div>
            </div>
          </Link>

          <button className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow" aria-label="Notifications">
            <Bell className="h-5 w-5" />
          </button>
        </div>
        {settings?.announcement && (
          <div className="border-t border-white/5 bg-orange/10 px-4 py-1.5 text-center text-[11px] font-medium text-orange">
            {settings.announcement}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-4">{children}</main>

      <Footer />

      {/* Bottom tab bar */}
      <nav className="fixed bottom-3 left-1/2 z-40 -translate-x-1/2 px-3">
        <div className="glass-strong flex items-center gap-1 rounded-2xl px-2 py-1.5 shadow-glow">
          {bottomNav.map(({ to, icon: Icon, label }) => {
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

      {/* Floating WhatsApp */}
      {waNumber && (
        <a
          href={`https://wa.me/${waNumber.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-24 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-emerald-500 text-white shadow-glow transition-transform hover:scale-105"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      )}

      {/* Side drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50" onClick={() => setDrawerOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="absolute inset-y-0 left-0 w-[86%] max-w-[360px] overflow-y-auto bg-white text-emerald-900 shadow-2xl animate-in slide-in-from-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-emerald-100 px-4 py-4">
              <div className="flex items-center gap-2 min-w-0">
                {settings?.logo_url ? (
                  <img src={settings.logo_url} alt="" className="h-9 w-9 rounded-lg object-cover" />
                ) : (
                  <div className="grid h-9 w-9 place-items-center rounded-lg brand-gradient text-white font-black text-sm">EX</div>
                )}
                <div className="min-w-0">
                  <div className="truncate font-display font-bold">{brand}</div>
                  <div className="truncate text-[11px] text-emerald-700/70">{tagline}</div>
                </div>
              </div>
              <button onClick={() => setDrawerOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg border border-emerald-100">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* User card */}
            <div className="mx-4 mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-emerald-500 text-white font-bold">
                  {(user?.email ?? "G").slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="truncate font-semibold">{user?.email ?? "Guest"}</div>
                  <div className="text-[11px] text-emerald-700/80">Balance: ₹0.00</div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/account" onClick={() => setDrawerOpen(false)} className="rounded-xl bg-white px-3 py-2 text-center text-sm font-semibold shadow-sm">Profile</Link>
                <Link to="/orders" onClick={() => setDrawerOpen(false)} className="rounded-xl bg-white px-3 py-2 text-center text-sm font-semibold shadow-sm">My Orders</Link>
              </div>
            </div>

            <div className="p-4 space-y-1.5">
              <DrawerLink to="/" icon={Home} label="Home" onClick={() => setDrawerOpen(false)} />
              <DrawerLink to="/account" icon={UserIcon} label="Profile" onClick={() => setDrawerOpen(false)} />
              <DrawerLink to="/orders" icon={ListOrdered} label="Orders" onClick={() => setDrawerOpen(false)} />
              <SoonLink icon={Wallet} label="Add Balance" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={Trophy} label="Leaderboard" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={MapPin} label="Region Checker" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={RefreshCcw} label="Refund Policy" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={FileText} label="Terms" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={ShieldQuestion} label="Privacy" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={Mail} label="Contact Us" onClose={() => setDrawerOpen(false)} />
            </div>


            {!user && (
              <div className="p-4">
                <Link to="/auth" onClick={() => setDrawerOpen(false)} className="block rounded-xl bg-emerald-600 px-4 py-3 text-center text-sm font-bold text-white shadow-sm">
                  Sign in / Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DrawerLink({ to, icon: Icon, label, onClick }: { to: string; icon: React.ComponentType<{ className?: string }>; label: string; onClick?: () => void }) {
  return (
    <Link to={to} onClick={onClick} className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-50">
      <Icon className="h-4 w-4 text-emerald-600" />
      <span>{label}</span>
    </Link>
  );
}

function SoonLink({ icon: Icon, label, onClose }: { icon: React.ComponentType<{ className?: string }>; label: string; onClose: () => void }) {
  return (
    <button
      onClick={() => { toast.info(`${label} — coming soon`); onClose(); }}
      className="flex w-full items-center gap-3 rounded-xl border border-emerald-100 bg-white px-4 py-3 text-left text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
    >
      <Icon className="h-4 w-4 text-emerald-600" />
      <span>{label}</span>
    </button>
  );
}


function Footer() {
  const { data: settings } = useSiteSettings();
  if (!settings) return null;
  return (
    <footer className="mx-auto mt-12 max-w-6xl px-4 pb-6">
      <div className="glass rounded-2xl p-6">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <div className="font-display text-lg font-bold">{settings.brand_name}</div>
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
          © {new Date().getFullYear()} {settings.brand_name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
