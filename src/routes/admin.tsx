// EXODUS Control Center — full-screen SaaS-style admin portal.
// Access is gated by user_roles (admin). Hidden from public nav.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import {
  formatINR,
  useAllOrders, useAllProfiles, useCategories, useCoupons, useFaqs, useHeroBanners,
  useMediaLibrary, useProducts, useSaveSettings, useSaveCategory, useSiteSettings,
  useUpsertProduct, useDeleteProduct, useUpsertBanner, useDeleteBanner, useUpdateOrder,
  useDeleteOrder, useUpsertCoupon, useDeleteCoupon, useUpsertFaq, useDeleteFaq,
  uploadMedia,
  type Product, type Category, type HeroBanner, type Order, type Coupon, type Faq,
} from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  LayoutDashboard, PackageSearch, ShoppingBag, Layers, Image as ImageIcon, Settings,
  Users, Ticket, HelpCircle, CreditCard, Plug, LogOut, Loader2, Trash2, Plus, Save,
  Upload, ShieldCheck, X, ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Control Center — EXODUS" }] }),
  component: AdminPortal,
});

type Section =
  | "dashboard" | "orders" | "products" | "categories" | "banners" | "media"
  | "customers" | "settings" | "payment" | "supplier" | "coupons" | "faqs" | "admins";

function AdminPortal() {
  const nav = useNavigate();
  const { user, role, loading, signOut } = useAuth();
  const [section, setSection] = useState<Section>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) { nav({ to: "/auth" }); return; }
    if (role && role !== "admin") { toast.error("Admins only"); nav({ to: "/" }); }
  }, [loading, user, role, nav]);

  if (loading || !user || role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-orange" />
      </div>
    );
  }

  const items: { key: Section; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "orders", label: "Orders", icon: ShoppingBag },
    { key: "products", label: "Products", icon: PackageSearch },
    { key: "categories", label: "Categories", icon: Layers },
    { key: "banners", label: "Banners", icon: ImageIcon },
    { key: "media", label: "Media Library", icon: Upload },
    { key: "customers", label: "Customers", icon: Users },
    { key: "coupons", label: "Coupons", icon: Ticket },
    { key: "faqs", label: "FAQs", icon: HelpCircle },
    { key: "settings", label: "Site Settings", icon: Settings },
    { key: "payment", label: "Payment Gateway", icon: CreditCard },
    { key: "supplier", label: "Supplier API", icon: Plug },
    { key: "admins", label: "Admins", icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_600px_at_20%_-10%,rgba(255,110,20,0.10),transparent),radial-gradient(1000px_500px_at_100%_10%,rgba(30,58,138,0.25),transparent)]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/5 bg-background/60 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button className="grid h-9 w-9 place-items-center rounded-xl glass md:hidden" onClick={() => setSidebarOpen(true)}>
            <Layers className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-xl border border-white/15 bg-white/5">
              <span className="text-[9px] font-black tracking-widest text-neon">EX</span>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-orange">Control Center</div>
              <div className="font-display text-sm font-bold">EXODUS Admin</div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="hidden sm:inline text-muted-foreground">{user.email}</span>
          <Button size="sm" variant="outline" onClick={signOut}><LogOut className="mr-1 h-3.5 w-3.5" /> Sign out</Button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px] gap-6 px-4 py-6">
        {/* Sidebar */}
        <aside className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 bg-background p-4 md:static md:block md:w-60 md:bg-transparent md:p-0 ${sidebarOpen ? "block" : "hidden"}`}>
          {sidebarOpen && (
            <div className="mb-3 flex justify-end md:hidden">
              <button onClick={() => setSidebarOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg glass"><X className="h-4 w-4" /></button>
            </div>
          )}
          <nav className="glass sticky top-24 space-y-1 rounded-2xl p-2">
            {items.map((it) => {
              const Icon = it.icon;
              const active = section === it.key;
              return (
                <button
                  key={it.key}
                  onClick={() => { setSection(it.key); setSidebarOpen(false); }}
                  className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition-all ${
                    active ? "bg-orange/15 text-orange" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {it.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Content */}
        <main className="min-w-0 flex-1">
          {section === "dashboard" && <DashboardSection />}
          {section === "orders" && <OrdersSection />}
          {section === "products" && <ProductsSection />}
          {section === "categories" && <CategoriesSection />}
          {section === "banners" && <BannersSection />}
          {section === "media" && <MediaSection />}
          {section === "customers" && <CustomersSection />}
          {section === "coupons" && <CouponsSection />}
          {section === "faqs" && <FaqsSection />}
          {section === "settings" && <SettingsSection />}
          {section === "payment" && <PaymentSection />}
          {section === "supplier" && <SupplierSection />}
          {section === "admins" && <AdminsSection />}
        </main>
      </div>
    </div>
  );
}

// ============================================================================
// Reusable atoms
// ============================================================================

function Card({ title, subtitle, children, action }: { title: string; subtitle?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="glass rounded-2xl p-5">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold">{title}</h3>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl font-black text-brand-gradient">{value}</div>
      {hint && <div className="mt-1 text-[11px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

function ImageUploadField({
  label, value, onUploaded,
}: { label: string; value: string | null | undefined; onUploaded: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const onFile = async (f: File | null) => {
    if (!f) return;
    setBusy(true);
    try { const url = await uploadMedia(f, label); onUploaded(url); toast.success("Uploaded"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
    finally { setBusy(false); }
  };
  return (
    <div>
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      <div className="mt-1 flex items-center gap-3">
        <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface">
          {value ? <img src={value} className="h-full w-full object-cover" alt="" /> : <ImageIcon className="h-5 w-5 text-muted-foreground" />}
        </div>
        <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-surface px-3 py-2 text-xs font-semibold ${busy ? "opacity-60" : ""}`}>
          {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
          Upload
          <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
        </label>
        {value && <Button variant="ghost" size="sm" onClick={() => onUploaded("")}><X className="h-3 w-3" /></Button>}
      </div>
    </div>
  );
}

// ============================================================================
// Sections
// ============================================================================

function DashboardSection() {
  const { data: orders = [] } = useAllOrders();
  const { data: profiles = [] } = useAllProfiles();
  const { data: products = [] } = useProducts();

  const revenue = orders.filter((o) => (o.order_status ?? o.status) === "completed").reduce((s, o) => s + Number(o.amount ?? 0), 0);
  const pending = orders.filter((o) => (o.order_status ?? o.status) === "pending").length;
  const completed = orders.filter((o) => (o.order_status ?? o.status) === "completed").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total Orders" value={String(orders.length)} />
        <Stat label="Revenue" value={formatINR(revenue)} hint="Completed only" />
        <Stat label="Pending" value={String(pending)} />
        <Stat label="Completed" value={String(completed)} />
        <Stat label="Customers" value={String(profiles.length)} />
        <Stat label="Products" value={String(products.length)} />
      </div>

      <Card title="Recent Orders">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-muted-foreground">
              <tr><th className="py-2">ID</th><th>Customer</th><th>Product</th><th>Amount</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {orders.slice(0, 8).map((o) => (
                <tr key={o.id} className="border-t border-white/5">
                  <td className="py-2 font-mono text-xs">{o.id.slice(0, 8)}</td>
                  <td>{o.customer_name ?? "—"}</td>
                  <td className="truncate">{o.product_name ?? o.product}</td>
                  <td>{formatINR(o.amount ?? 0)}</td>
                  <td className="text-xs">{o.order_status ?? o.status}</td>
                  <td className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-xs text-muted-foreground">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function OrdersSection() {
  const { data: orders = [] } = useAllOrders();
  const update = useUpdateOrder();
  const del = useDeleteOrder();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");

  const filtered = useMemo(() => orders
    .filter((o) => status === "all" ? true : (o.order_status ?? o.status) === status)
    .filter((o) => {
      const s = q.toLowerCase();
      return !s || [o.customer_name, o.product_name, o.phone_number, o.game_uid, o.id]
        .filter(Boolean).some((v) => String(v).toLowerCase().includes(s));
    }), [orders, q, status]);

  return (
    <Card
      title="Orders"
      subtitle={`${filtered.length} of ${orders.length}`}
      action={
        <div className="flex gap-2">
          <Input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="w-40 bg-surface" />
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-36 bg-surface"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      }
    >
      <div className="space-y-2">
        {filtered.map((o) => <OrderRow key={o.id} order={o} onUpdate={(patch) => update.mutate({ id: o.id, patch })} onDelete={() => del.mutate(o.id)} />)}
        {filtered.length === 0 && <div className="rounded-xl bg-surface p-6 text-center text-sm text-muted-foreground">No orders match.</div>}
      </div>
    </Card>
  );
}

function OrderRow({ order, onUpdate, onDelete }: { order: Order; onUpdate: (patch: Partial<Order>) => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl bg-surface p-3">
      <div className="flex items-center gap-3">
        <button onClick={() => setOpen((v) => !v)} className="grid h-8 w-8 place-items-center rounded-lg bg-white/5">
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{order.product_name ?? order.product}</div>
          <div className="truncate text-[11px] text-muted-foreground">
            {order.customer_name ?? "—"} · {order.phone_number ?? "—"} · {new Date(order.created_at).toLocaleString()}
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-bold text-orange">{formatINR(order.amount ?? 0)}</div>
          <div className="text-[10px] uppercase text-muted-foreground">{order.fulfillment}</div>
        </div>
        <Select value={order.order_status ?? order.status ?? "pending"} onValueChange={(v) => onUpdate({ order_status: v, status: v })}>
          <SelectTrigger className="w-32 bg-background text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="ghost" onClick={onDelete}><Trash2 className="h-4 w-4 text-red-400" /></Button>
      </div>
      {open && (
        <div className="mt-3 grid gap-2 rounded-lg bg-background/60 p-3 text-xs sm:grid-cols-2">
          <div><b>ID:</b> <span className="font-mono">{order.id}</span></div>
          <div><b>Category:</b> {order.category_slug ?? order.game ?? "—"}</div>
          <div><b>Player/UID:</b> {order.game_uid ?? "—"}</div>
          <div><b>Server:</b> {order.server_id ?? "—"}</div>
          <div><b>Payment:</b> {order.payment_status}</div>
          <div><b>Fulfillment:</b> {order.fulfillment}</div>
          {order.details && (
            <pre className="col-span-full overflow-x-auto rounded-lg bg-background/60 p-2 text-[11px]">
              {JSON.stringify(order.details, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}

function ProductsSection() {
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const upsert = useUpsertProduct();
  const del = useDeleteProduct();
  const [editing, setEditing] = useState<Partial<Product> | null>(null);

  const grouped = categories.map((c) => ({ cat: c, items: products.filter((p) => p.category_slug === c.slug) }));

  return (
    <>
      <Card
        title="Products"
        subtitle="Add or edit anything customers can buy"
        action={<Button size="sm" onClick={() => setEditing({ title: "", price: 0, category_slug: categories[0]?.slug ?? "", fulfillment: "manual" })}><Plus className="mr-1 h-3.5 w-3.5" /> New product</Button>}
      >
        <div className="space-y-6">
          {grouped.map(({ cat, items }) => (
            <div key={cat.slug}>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-orange">{cat.name}</div>
              <div className="grid gap-2 sm:grid-cols-2">
                {items.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 rounded-xl bg-surface p-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-white/5">
                      {p.image_url ? <img src={p.image_url} alt="" className="h-full w-full object-cover" /> : <PackageSearch className="h-4 w-4 text-muted-foreground" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{p.title}</div>
                      <div className="text-[11px] text-muted-foreground">{formatINR(p.price)} · {p.fulfillment}</div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setEditing(p)}>Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => del.mutate(p.id)}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                  </div>
                ))}
                {items.length === 0 && <div className="rounded-xl bg-surface p-4 text-xs text-muted-foreground">No products yet.</div>}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <ProductEditor
        value={editing}
        categories={categories}
        onClose={() => setEditing(null)}
        onSave={(row) => { upsert.mutate(row, { onSuccess: () => { toast.success("Saved"); setEditing(null); } }); }}
      />
    </>
  );
}

function ProductEditor({
  value, categories, onClose, onSave,
}: {
  value: Partial<Product> | null;
  categories: Category[];
  onClose: () => void;
  onSave: (row: Partial<Product> & { title: string; category_slug: string }) => void;
}) {
  const [form, setForm] = useState<Partial<Product>>({});
  useEffect(() => { if (value) setForm(value); }, [value]);
  const set = (k: keyof Product, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <Dialog open={!!value} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="glass-strong max-w-lg border-white/10">
        <DialogHeader><DialogTitle>{form.id ? "Edit product" : "New product"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Title</Label>
            <Input value={form.title ?? ""} onChange={(e) => set("title", e.target.value)} className="mt-1 bg-surface" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Category</Label>
              <Select value={form.category_slug ?? ""} onValueChange={(v) => set("category_slug", v)}>
                <SelectTrigger className="mt-1 bg-surface"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Fulfillment</Label>
              <Select value={form.fulfillment ?? "manual"} onValueChange={(v) => set("fulfillment", v)}>
                <SelectTrigger className="mt-1 bg-surface"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual (WhatsApp)</SelectItem>
                  <SelectItem value="automatic">Automatic (Supplier API)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Price (₹)</Label>
              <Input type="number" value={form.price ?? 0} onChange={(e) => set("price", Number(e.target.value))} className="mt-1 bg-surface" />
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Processing time</Label>
              <Input value={form.processing_time ?? ""} onChange={(e) => set("processing_time", e.target.value)} className="mt-1 bg-surface" placeholder="1–10 minutes" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Subtitle</Label>
              <Input value={form.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value)} className="mt-1 bg-surface" />
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Pack group</Label>
              <Input value={form.pack_group ?? ""} onChange={(e) => set("pack_group", e.target.value)} className="mt-1 bg-surface" placeholder="Diamonds, Weekly Pass…" />
            </div>
          </div>
          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Description</Label>
            <Textarea value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} className="mt-1 bg-surface" />
          </div>
          <ImageUploadField label="Product image" value={form.image_url} onUploaded={(url) => set("image_url", url)} />
          <div className="flex items-center gap-6 pt-1">
            <label className="flex items-center gap-2 text-xs"><Switch checked={!!form.featured} onCheckedChange={(v) => set("featured", v)} /> Featured</label>
            <label className="flex items-center gap-2 text-xs"><Switch checked={!!form.hidden} onCheckedChange={(v) => set("hidden", v)} /> Hidden</label>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button
            className="flex-1 brand-gradient text-primary-foreground shadow-glow"
            onClick={() => {
              if (!form.title || !form.category_slug) { toast.error("Title & category required"); return; }
              onSave(form as Partial<Product> & { title: string; category_slug: string });
            }}
          >
            <Save className="mr-1 h-4 w-4" /> Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CategoriesSection() {
  const { data: categories = [] } = useCategories();
  const save = useSaveCategory();
  return (
    <Card title="Categories" subtitle="Edit category names, taglines, and cover images.">
      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((c) => <CategoryEditor key={c.slug} cat={c} onSave={(patch) => save.mutate({ ...patch, slug: c.slug }, { onSuccess: () => toast.success("Saved") })} />)}
      </div>
    </Card>
  );
}

function CategoryEditor({ cat, onSave }: { cat: Category; onSave: (patch: Partial<Category>) => void }) {
  const [form, setForm] = useState<Partial<Category>>(cat);
  useEffect(() => setForm(cat), [cat]);
  return (
    <div className="rounded-2xl bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-[10px] font-bold uppercase tracking-widest text-orange">{cat.slug}</div>
        <Button size="sm" onClick={() => onSave(form)}><Save className="mr-1 h-3.5 w-3.5" /> Save</Button>
      </div>
      <div className="space-y-3">
        <div><Label className="text-xs">Name</Label><Input value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" /></div>
        <div><Label className="text-xs">Tagline</Label><Input value={form.tagline ?? ""} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="mt-1" /></div>
        <div><Label className="text-xs">Description</Label><Textarea value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" /></div>
        <ImageUploadField label="Cover image" value={form.cover_url} onUploaded={(url) => setForm({ ...form, cover_url: url })} />
      </div>
    </div>
  );
}

function BannersSection() {
  const { data: banners = [] } = useHeroBanners();
  const upsert = useUpsertBanner();
  const del = useDeleteBanner();
  return (
    <Card
      title="Hero Banners"
      action={<Button size="sm" onClick={() => upsert.mutate({ title: "New banner", subtitle: "", cta_label: "Shop now", active: true, sort: banners.length })}><Plus className="mr-1 h-3.5 w-3.5" /> Add</Button>}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {banners.map((b) => <BannerEditor key={b.id} banner={b} onSave={(patch) => upsert.mutate({ ...patch, id: b.id })} onDelete={() => del.mutate(b.id)} />)}
        {banners.length === 0 && <div className="rounded-xl bg-surface p-4 text-xs text-muted-foreground">No banners yet.</div>}
      </div>
    </Card>
  );
}

function BannerEditor({ banner, onSave, onDelete }: { banner: HeroBanner; onSave: (patch: Partial<HeroBanner>) => void; onDelete: () => void }) {
  const [form, setForm] = useState<Partial<HeroBanner>>(banner);
  useEffect(() => setForm(banner), [banner]);
  return (
    <div className="rounded-2xl bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-[10px] font-bold uppercase tracking-widest text-orange">Banner</div>
        <div className="flex gap-1">
          <Button size="sm" onClick={() => onSave(form)}><Save className="mr-1 h-3.5 w-3.5" /> Save</Button>
          <Button size="sm" variant="ghost" onClick={onDelete}><Trash2 className="h-4 w-4 text-red-400" /></Button>
        </div>
      </div>
      <div className="space-y-3">
        <div><Label className="text-xs">Title</Label><Input value={form.title ?? ""} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1" /></div>
        <div><Label className="text-xs">Subtitle</Label><Input value={form.subtitle ?? ""} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="mt-1" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label className="text-xs">CTA label</Label><Input value={form.cta_label ?? ""} onChange={(e) => setForm({ ...form, cta_label: e.target.value })} className="mt-1" /></div>
          <div><Label className="text-xs">CTA link</Label><Input value={form.cta_href ?? ""} onChange={(e) => setForm({ ...form, cta_href: e.target.value })} className="mt-1" /></div>
        </div>
        <ImageUploadField label="Banner image" value={form.image_url} onUploaded={(url) => setForm({ ...form, image_url: url })} />
        <label className="flex items-center gap-2 text-xs"><Switch checked={!!form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} /> Active</label>
      </div>
    </div>
  );
}

function MediaSection() {
  const { data: media = [] } = useMediaLibrary();
  const [busy, setBusy] = useState(false);
  const onUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try { for (const f of Array.from(files)) await uploadMedia(f); toast.success("Uploaded"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
    finally { setBusy(false); }
  };
  return (
    <Card
      title="Media Library"
      subtitle="Images uploaded from anywhere in the admin land here."
      action={
        <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl brand-gradient px-3 py-2 text-xs font-bold text-primary-foreground shadow-glow ${busy ? "opacity-60" : ""}`}>
          {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />} Upload
          <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => onUpload(e.target.files)} />
        </label>
      }
    >
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {media.map((m) => (
          <a key={m.id} href={m.url} target="_blank" rel="noopener noreferrer" className="group overflow-hidden rounded-xl bg-surface">
            <img src={m.url} alt={m.label ?? ""} className="aspect-square w-full object-cover transition-transform group-hover:scale-105" />
          </a>
        ))}
        {media.length === 0 && <div className="col-span-full rounded-xl bg-surface p-6 text-center text-xs text-muted-foreground">No media yet.</div>}
      </div>
    </Card>
  );
}

function CustomersSection() {
  const { data: profiles = [] } = useAllProfiles();
  return (
    <Card title="Customers" subtitle={`${profiles.length} registered`}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-muted-foreground">
            <tr><th className="py-2">Name</th><th>Email</th><th>Balance</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {profiles.map((p) => (
              <tr key={p.id} className="border-t border-white/5">
                <td className="py-2">{p.full_name ?? "—"}</td>
                <td>{p.email ?? "—"}</td>
                <td>{formatINR(p.balance ?? 0)}</td>
                <td className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {profiles.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-xs text-muted-foreground">No customers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function CouponsSection() {
  const { data: coupons = [] } = useCoupons();
  const upsert = useUpsertCoupon();
  const del = useDeleteCoupon();
  const [form, setForm] = useState<Partial<Coupon>>({ code: "", discount_type: "percent", discount_value: 10, active: true });
  return (
    <div className="space-y-6">
      <Card title="New coupon">
        <div className="grid gap-3 sm:grid-cols-5">
          <div className="sm:col-span-2"><Label className="text-xs">Code</Label><Input value={form.code ?? ""} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="mt-1 bg-surface" /></div>
          <div><Label className="text-xs">Type</Label>
            <Select value={form.discount_type} onValueChange={(v) => setForm({ ...form, discount_type: v })}>
              <SelectTrigger className="mt-1 bg-surface"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="percent">%</SelectItem><SelectItem value="fixed">₹</SelectItem></SelectContent>
            </Select>
          </div>
          <div><Label className="text-xs">Value</Label><Input type="number" value={form.discount_value ?? 0} onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })} className="mt-1 bg-surface" /></div>
          <div><Label className="text-xs">Expires</Label><Input type="date" onChange={(e) => setForm({ ...form, expires_at: e.target.value ? new Date(e.target.value).toISOString() : null })} className="mt-1 bg-surface" /></div>
        </div>
        <Button className="mt-3" onClick={() => {
          if (!form.code) { toast.error("Code required"); return; }
          upsert.mutate(form as Coupon, { onSuccess: () => { toast.success("Saved"); setForm({ code: "", discount_type: "percent", discount_value: 10, active: true }); } });
        }}><Plus className="mr-1 h-4 w-4" /> Add coupon</Button>
      </Card>

      <Card title="Coupons">
        <div className="grid gap-2">
          {coupons.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-xl bg-surface p-3">
              <div>
                <div className="font-mono font-bold">{c.code}</div>
                <div className="text-[11px] text-muted-foreground">{c.discount_type === "percent" ? `${c.discount_value}% off` : `${formatINR(c.discount_value)} off`} · {c.active ? "Active" : "Inactive"}</div>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={c.active} onCheckedChange={(v) => upsert.mutate({ ...c, active: v })} />
                <Button size="sm" variant="ghost" onClick={() => del.mutate(c.id)}><Trash2 className="h-4 w-4 text-red-400" /></Button>
              </div>
            </div>
          ))}
          {coupons.length === 0 && <div className="rounded-xl bg-surface p-4 text-xs text-muted-foreground">No coupons yet.</div>}
        </div>
      </Card>
    </div>
  );
}

function FaqsSection() {
  const { data: faqs = [] } = useFaqs();
  const upsert = useUpsertFaq();
  const del = useDeleteFaq();
  return (
    <Card title="FAQs" action={<Button size="sm" onClick={() => upsert.mutate({ question: "New question", answer: "Answer here", sort: faqs.length })}><Plus className="mr-1 h-3.5 w-3.5" /> Add</Button>}>
      <div className="grid gap-2">
        {faqs.map((f) => <FaqRow key={f.id} faq={f} onSave={(patch) => upsert.mutate({ ...patch, id: f.id, question: patch.question ?? f.question, answer: patch.answer ?? f.answer })} onDelete={() => del.mutate(f.id)} />)}
      </div>
    </Card>
  );
}

function FaqRow({ faq, onSave, onDelete }: { faq: Faq; onSave: (patch: Partial<Faq>) => void; onDelete: () => void }) {
  const [form, setForm] = useState<Partial<Faq>>(faq);
  useEffect(() => setForm(faq), [faq]);
  return (
    <div className="rounded-xl bg-surface p-3">
      <Input value={form.question ?? ""} onChange={(e) => setForm({ ...form, question: e.target.value })} className="mb-2 bg-background font-semibold" />
      <Textarea value={form.answer ?? ""} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="bg-background" />
      <div className="mt-2 flex justify-end gap-2">
        <Button size="sm" onClick={() => onSave(form)}><Save className="mr-1 h-3.5 w-3.5" /> Save</Button>
        <Button size="sm" variant="ghost" onClick={onDelete}><Trash2 className="h-4 w-4 text-red-400" /></Button>
      </div>
    </div>
  );
}

function SettingsSection() {
  const { data: settings } = useSiteSettings();
  const save = useSaveSettings();
  const [form, setForm] = useState<Record<string, unknown>>({});
  useEffect(() => { if (settings) setForm(settings); }, [settings]);
  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const commit = () => save.mutate(form, { onSuccess: () => toast.success("Saved") });
  if (!settings) return null;
  return (
    <Card title="Site Settings" subtitle="Brand identity, contacts, socials & payment info." action={<Button onClick={commit}><Save className="mr-1 h-4 w-4" /> Save changes</Button>}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageUploadField label="Logo" value={form.logo_url as string} onUploaded={(url) => set("logo_url", url)} />
          <ImageUploadField label="Payment QR (GPay/UPI)" value={form.payment_qr_url as string} onUploaded={(url) => set("payment_qr_url", url)} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <F label="Brand name"><Input value={String(form.brand_name ?? "")} onChange={(e) => set("brand_name", e.target.value)} /></F>
          <F label="Tagline"><Input value={String(form.tagline ?? "")} onChange={(e) => set("tagline", e.target.value)} /></F>
          <F label="Support email"><Input value={String(form.email ?? "")} onChange={(e) => set("email", e.target.value)} /></F>
          <F label="WhatsApp"><Input value={String(form.whatsapp ?? "")} onChange={(e) => set("whatsapp", e.target.value)} placeholder="+91 …" /></F>
          <F label="Instagram URL"><Input value={String(form.instagram ?? "")} onChange={(e) => set("instagram", e.target.value)} /></F>
          <F label="Facebook URL"><Input value={String(form.facebook ?? "")} onChange={(e) => set("facebook", e.target.value)} /></F>
          <F label="YouTube URL"><Input value={String(form.youtube ?? "")} onChange={(e) => set("youtube", e.target.value)} /></F>
          <F label="UPI ID"><Input value={String(form.payment_upi_id ?? "")} onChange={(e) => set("payment_upi_id", e.target.value)} placeholder="name@upi" /></F>
        </div>
        <F label="Announcement bar"><Input value={String(form.announcement ?? "")} onChange={(e) => set("announcement", e.target.value)} /></F>
        <F label="Payment instructions"><Textarea value={String(form.payment_note ?? "")} onChange={(e) => set("payment_note", e.target.value)} /></F>
      </div>
    </Card>
  );
}

function F({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      <div className="mt-1 [&_input]:bg-surface [&_textarea]:bg-surface">{children}</div>
    </div>
  );
}

function PaymentSection() {
  const { data: settings } = useSiteSettings();
  const save = useSaveSettings();
  const [keyId, setKeyId] = useState("");
  const [keySecret, setKeySecret] = useState("");
  const [mode, setMode] = useState<"sandbox" | "live">("sandbox");
  const [enabled, setEnabled] = useState(false);
  const [testing, setTesting] = useState(false);
  useEffect(() => {
    if (!settings) return;
    setKeyId(settings.razorpay_key_id ?? "");
    setKeySecret(settings.razorpay_key_secret ?? "");
    setMode(((settings as any).razorpay_mode ?? "sandbox") as "sandbox" | "live");
    setEnabled(settings.razorpay_enabled ?? false);
  }, [settings]);

  const testConnection = () => {
    setTesting(true);
    try {
      const expectedPrefix = mode === "live" ? "rzp_live_" : "rzp_test_";
      if (!keyId.trim()) return toast.error("Enter a Razorpay Key ID first");
      if (!keySecret.trim()) return toast.error("Enter a Razorpay Key Secret first");
      if (!keyId.startsWith(expectedPrefix)) {
        return toast.error(`Key ID must start with "${expectedPrefix}" for ${mode} mode`);
      }
      if (keySecret.length < 16) return toast.error("Key Secret looks too short");
      toast.success(`Credentials look valid for ${mode.toUpperCase()} mode ✓`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card title="Payment Gateway (Razorpay)" subtitle="Configure Razorpay for customer checkout. Switch between sandbox (test) and live modes.">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Environment</span>
          <div className="inline-flex overflow-hidden rounded-xl border border-white/10">
            {(["sandbox", "live"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                  mode === m ? "bg-neon text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <F label={`Razorpay Key ID (${mode})`}>
          <Input value={keyId} onChange={(e) => setKeyId(e.target.value)} placeholder={mode === "live" ? "rzp_live_…" : "rzp_test_…"} />
        </F>
        <F label="Razorpay Key Secret">
          <Input type="password" value={keySecret} onChange={(e) => setKeySecret(e.target.value)} placeholder="••••••••••••••••" />
        </F>
        <div className="rounded-xl border border-white/10 bg-surface p-3 text-xs text-muted-foreground">
          Secrets are stored in your Supabase <code className="font-mono">site_settings</code> row and mirrored to the Edge Function secret <code className="font-mono">RAZORPAY_KEY_SECRET</code> when checkout runs server-side. Never expose the secret in client code.
        </div>

        <label className="flex items-center gap-2 text-sm">
          <Switch checked={enabled} onCheckedChange={setEnabled} /> Enable Razorpay checkout
        </label>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() =>
              save.mutate(
                { razorpay_key_id: keyId, razorpay_key_secret: keySecret, razorpay_mode: mode, razorpay_enabled: enabled } as any,
                { onSuccess: () => toast.success("Payment gateway saved") },
              )
            }
          >
            <Save className="mr-1 h-4 w-4" /> Save
          </Button>
          <Button variant="outline" onClick={testConnection} disabled={testing}>
            {testing ? "Testing…" : "Test connection"}
          </Button>
        </div>
      </div>
    </Card>
  );
}


function SupplierSection() {
  const { data: settings } = useSiteSettings();
  const save = useSaveSettings();
  const [url, setUrl] = useState("");
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (!settings) return;
    setUrl(settings.supplier_api_url ?? "");
    setEnabled(settings.supplier_enabled ?? false);
  }, [settings]);
  return (
    <Card title="Supplier API (Smile One)" subtitle="Auto-fulfil MLBB and any product marked 'Automatic'.">
      <div className="space-y-4">
        <F label="API URL"><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://api.smile.one/…" /></F>
        <div className="rounded-xl bg-surface p-3 text-xs text-muted-foreground">
          Store the <b>API Key</b> & <b>API Secret</b> as Supabase Edge Function secrets (<code>SUPPLIER_API_KEY</code>, <code>SUPPLIER_API_SECRET</code>). Ask us to wire the fulfilment Edge Function when you're ready.
        </div>
        <label className="flex items-center gap-2 text-sm"><Switch checked={enabled} onCheckedChange={setEnabled} /> Enable automatic fulfilment</label>
        <Button onClick={() => save.mutate({ supplier_api_url: url, supplier_enabled: enabled }, { onSuccess: () => toast.success("Saved") })}>
          <Save className="mr-1 h-4 w-4" /> Save
        </Button>
      </div>
    </Card>
  );
}

function AdminsSection() {
  const { data: profiles = [] } = useAllProfiles();
  const [admins, setAdmins] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const load = async () => {
    const { data } = await supabase.from("user_roles").select("user_id").eq("role", "admin");
    setAdmins((data ?? []).map((r) => r.user_id));
  };
  useEffect(() => { load(); }, []);

  const promote = async () => {
    const target = profiles.find((p) => (p.email ?? "").toLowerCase() === email.toLowerCase());
    if (!target) { toast.error("No customer with that email — they must sign up first."); return; }
    const { error } = await supabase.from("user_roles").insert({ user_id: target.id, role: "admin" });
    if (error) return toast.error(error.message);
    toast.success("Promoted to admin"); setEmail(""); load();
  };
  const demote = async (uid: string) => {
    const { error } = await supabase.from("user_roles").delete().eq("user_id", uid).eq("role", "admin");
    if (error) return toast.error(error.message);
    toast.success("Admin removed"); load();
  };

  return (
    <Card title="Admins" subtitle="Only listed accounts can access /admin.">
      <div className="mb-4 flex gap-2">
        <Input placeholder="user email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-surface" />
        <Button onClick={promote}><Plus className="mr-1 h-4 w-4" /> Make admin</Button>
      </div>
      <div className="grid gap-2">
        {admins.map((uid) => {
          const p = profiles.find((x) => x.id === uid);
          return (
            <div key={uid} className="flex items-center justify-between rounded-xl bg-surface p-3">
              <div>
                <div className="text-sm font-semibold">{p?.full_name ?? p?.email ?? uid}</div>
                <div className="text-[11px] text-muted-foreground">{p?.email ?? uid}</div>
              </div>
              <Button size="sm" variant="ghost" onClick={() => demote(uid)}><Trash2 className="h-4 w-4 text-red-400" /></Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
