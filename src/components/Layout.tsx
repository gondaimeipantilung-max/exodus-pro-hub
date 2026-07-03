// Neon-black customer top bar with hamburger drawer + bottom nav + floating WhatsApp.
// Admin link is never shown publicly — admins reach /admin via /auth after signing in.
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home, ListOrdered, User as UserIcon, Wallet, Menu, X, Bell,
  MapPin, Trophy, RefreshCcw, FileText, ShieldQuestion, Mail, MessageCircle,
  LogOut, LayoutDashboard, ImageIcon, CheckCheck,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useSiteSettings, useNotifications, useMarkAllNotificationsRead } from "@/lib/db";
import { useAuth } from "@/lib/auth-context";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function Layout({ children }: { children: ReactNode }) {
  const { data: settings } = useSiteSettings();
  const { user, role, signOut } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data: notifs = [] } = useNotifications(user?.id);
  const markAll = useMarkAllNotificationsRead();
  const unread = notifs.filter((n) => !n.read).length;

  const bottomNav = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/orders", icon: ListOrdered, label: "Orders" },
    { to: "/leaderboard", icon: Trophy, label: "Ranks" },
    { to: "/account", icon: UserIcon, label: "Profile" },
  ] as const;

  const brand = settings?.brand_name ?? "EXODUS OFFICIAL STORE";
  const tagline = settings?.tagline ?? "Premium digital marketplace";
  const waNumber = settings?.whatsapp ?? "";

  return (
    <div className="min-h-screen pb-28">
      {/* Top bar */}
      <header className="sticky top-0 z-40 glass-strong border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <button
            onClick={() => setDrawerOpen(true)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/5 text-foreground hover:border-neon/40 hover:text-neon transition-colors"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="flex min-w-0 flex-1 items-center gap-2.5 justify-center sm:justify-start">
            <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/15 bg-white/5">
              {settings?.logo_url ? (
                <img src={settings.logo_url} alt="EXODUS logo" className="h-full w-full object-cover" />
              ) : (
                <ImageIcon className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-[13px] sm:text-sm font-black tracking-tight leading-none">{brand}</div>
              <div className="mt-1 truncate text-[10px] text-muted-foreground leading-none">{tagline}</div>
            </div>
          </Link>

          <Popover>
            <PopoverTrigger asChild>
              <button className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/5 text-foreground hover:border-neon/40 hover:text-neon transition-colors" aria-label="Notifications">
                <Bell className="h-5 w-5" />
                {unread > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-neon px-1 text-[9px] font-black text-primary-foreground">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0 border-white/10 bg-background/95 backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div className="font-display font-bold text-sm">Notifications</div>
                {user && unread > 0 && (
                  <button onClick={() => markAll.mutate(user.id)} className="flex items-center gap-1 text-[11px] text-neon hover:underline">
                    <CheckCheck className="h-3 w-3" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifs.length === 0 && (
                  <div className="p-6 text-center text-xs text-muted-foreground">You're all caught up.</div>
                )}
                {notifs.map((n) => (
                  <div key={n.id} className={`border-b border-white/5 px-4 py-3 ${n.read ? "opacity-60" : ""}`}>
                    <div className="flex items-start gap-2">
                      {!n.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neon" />}
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold leading-tight">{n.title}</div>
                        {n.body && <div className="mt-0.5 text-xs text-muted-foreground">{n.body}</div>}
                        <div className="mt-1 text-[10px] text-muted-foreground">{new Date(n.created_at).toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>
        {settings?.announcement && (
          <div className="border-t border-white/10 bg-white/5 px-4 py-1.5 text-center text-[11px] font-medium text-neon">
            {settings.announcement}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-4">{children}</main>

      <Footer />

      {/* Bottom tab bar */}
      <nav className="fixed bottom-3 left-1/2 z-40 -translate-x-1/2 px-3">
        <div className="glass-strong flex items-center gap-1 rounded-2xl px-2 py-1.5 shadow-neon">
          {bottomNav.map(({ to, icon: Icon, label }) => {
            const active = pathname === to || (to !== "/" && pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                className={`flex min-w-[64px] flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] transition-all ${
                  active ? "brand-gradient text-primary-foreground shadow-neon" : "text-muted-foreground hover:text-neon"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="font-semibold">{label}</span>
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
          className="fixed bottom-24 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-neon transition-transform hover:scale-105 animate-pulse-neon"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      )}

      {/* Side drawer (neon-black) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50" onClick={() => setDrawerOpen(false)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div
            className="absolute inset-y-0 left-0 w-[86%] max-w-[360px] overflow-y-auto bg-background text-foreground shadow-2xl border-r border-neon/20 animate-in slide-in-from-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/5 px-4 py-4 glass-strong">
              <div className="flex items-center gap-2 min-w-0">
                {settings?.logo_url ? (
                  <img src={settings.logo_url} alt="" className="h-9 w-9 rounded-lg object-cover ring-1 ring-neon/40" />
                ) : (
                  <div className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/5"><ImageIcon className="h-4 w-4 text-muted-foreground" /></div>
                )}
                <div className="min-w-0">
                  <div className="truncate font-display font-bold">{brand}</div>
                  <div className="truncate text-[11px] text-muted-foreground">{tagline}</div>
                </div>
              </div>
              <button onClick={() => setDrawerOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg glass">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* User card */}
            <div className="mx-4 mt-4 rounded-2xl glass-neon p-3">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-full brand-gradient text-primary-foreground font-bold shadow-neon">
                  {(user?.email ?? "G").slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{user?.email ?? "Guest player"}</div>
                  <div className="text-[11px] text-neon">Balance: ₹0.00</div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/account" onClick={() => setDrawerOpen(false)} className="rounded-xl glass px-3 py-2 text-center text-xs font-semibold">Profile</Link>
                <Link to="/orders" onClick={() => setDrawerOpen(false)} className="rounded-xl glass px-3 py-2 text-center text-xs font-semibold">My Orders</Link>
              </div>
            </div>

            <div className="p-4 space-y-1.5">
              <DrawerLink to="/" icon={Home} label="Home" onClick={() => setDrawerOpen(false)} />
              <DrawerLink to="/account" icon={UserIcon} label="Profile" onClick={() => setDrawerOpen(false)} />
              <DrawerLink to="/orders" icon={ListOrdered} label="Orders" onClick={() => setDrawerOpen(false)} />
              <DrawerLink to="/leaderboard" icon={Trophy} label="Leaderboard" onClick={() => setDrawerOpen(false)} />
              <SoonLink icon={Wallet} label="Add Balance" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={MapPin} label="Region Checker" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={RefreshCcw} label="Refund Policy" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={FileText} label="Terms" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={ShieldQuestion} label="Privacy" onClose={() => setDrawerOpen(false)} />
              <SoonLink icon={Mail} label="Contact Us" onClose={() => setDrawerOpen(false)} />
              {role === "admin" && (
                <Link to="/admin" onClick={() => setDrawerOpen(false)} className="flex items-center gap-3 rounded-xl glass-neon px-4 py-3 text-sm font-semibold text-neon">
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Control Center</span>
                </Link>
              )}
            </div>

            <div className="p-4 pt-0">
              {!user ? (
                <Link to="/auth" onClick={() => setDrawerOpen(false)} className="block rounded-xl brand-gradient px-4 py-3 text-center text-sm font-bold text-primary-foreground shadow-neon">
                  Sign in / Create account
                </Link>
              ) : (
                <button
                  onClick={async () => { await signOut(); setDrawerOpen(false); toast.success("Signed out"); }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl glass px-4 py-3 text-sm font-bold"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DrawerLink({ to, icon: Icon, label, onClick }: { to: string; icon: React.ComponentType<{ className?: string }>; label: string; onClick?: () => void }) {
  return (
    <Link to={to} onClick={onClick} className="flex items-center gap-3 rounded-xl glass px-4 py-3 text-sm font-semibold text-foreground hover:text-neon transition-colors">
      <Icon className="h-4 w-4 text-neon" />
      <span>{label}</span>
    </Link>
  );
}

function SoonLink({ icon: Icon, label, onClose }: { icon: React.ComponentType<{ className?: string }>; label: string; onClose: () => void }) {
  return (
    <button
      onClick={() => { toast.info(`${label} — coming soon`); onClose(); }}
      className="flex w-full items-center gap-3 rounded-xl glass px-4 py-3 text-left text-sm font-semibold hover:text-neon transition-colors"
    >
      <Icon className="h-4 w-4 text-muted-foreground" />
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
            <div className="font-display text-lg font-bold text-brand-gradient">{settings.brand_name}</div>
            <p className="mt-2 text-xs text-muted-foreground">{settings.tagline}</p>
          </div>
          <div className="text-xs">
            <div className="mb-2 font-semibold text-neon">Contact</div>
            <div className="space-y-1 text-muted-foreground">
              <div>📧 {settings.email}</div>
              <div>💬 {settings.whatsapp}</div>
            </div>
          </div>
          <div className="text-xs">
            <div className="mb-2 font-semibold text-neon">Follow</div>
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
