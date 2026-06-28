import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";

import { store, useStore, fileToDataUrl, formatINR, type Product, type CategorySlug, type Order } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ShieldCheck, LogOut, Plus, Trash2, Pencil, Upload, ImageOff, Eye } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Dashboard — Exodus" }] }),
  component: AdminPage,
});

function AdminPage() {
  const session = useStore((s) => s.session);
  if (session?.type !== "admin") return <AdminLogin />;
  return <AdminDashboard />;
}

function AdminLogin() {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const submit = () => {
    try { store.loginAdmin(u, p); toast.success("Welcome, Agou"); }
    catch (e) { toast.error((e as Error).message); }
  };
  return (
    <div className="mx-auto max-w-sm animate-fade-up">
      <div className="glass-strong rounded-2xl p-6">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl brand-gradient shadow-glow">
          <ShieldCheck className="h-7 w-7 text-primary-foreground" />
        </div>
        <h1 className="mt-3 text-center font-display text-xl font-black">Admin Access</h1>
        <p className="mt-1 text-center text-xs text-muted-foreground">Restricted area. Enter the secret credentials.</p>
        <div className="mt-5 space-y-3">
          <div>
            <Label className="text-xs uppercase text-muted-foreground">Username</Label>
            <Input value={u} onChange={(e) => setU(e.target.value)} placeholder="Username" className="mt-1 bg-surface" />
          </div>
          <div>
            <Label className="text-xs uppercase text-muted-foreground">Password</Label>
            <Input type="password" value={p} onChange={(e) => setP(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Password" className="mt-1 bg-surface" />
          </div>
          <Button onClick={submit} className="w-full brand-gradient text-primary-foreground shadow-glow">Enter Dashboard</Button>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs uppercase tracking-widest text-orange">Admin Panel</div>
          <h1 className="font-display text-2xl font-black">Welcome back, Agou</h1>
        </div>
        <Button variant="outline" size="sm" onClick={() => { store.logout(); toast.success("Signed out"); }}>
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </Button>
      </div>

      <Tabs defaultValue="orders">
        <TabsList className="glass flex w-full flex-wrap justify-start gap-1 bg-transparent p-1">
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="site">Site & Banners</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
        </TabsList>
        <TabsContent value="orders" className="mt-4"><OrdersAdmin /></TabsContent>
        <TabsContent value="products" className="mt-4"><ProductsAdmin /></TabsContent>
        <TabsContent value="categories" className="mt-4"><CategoriesAdmin /></TabsContent>
        <TabsContent value="site" className="mt-4"><SiteAdmin /></TabsContent>
        <TabsContent value="content" className="mt-4"><ContentAdmin /></TabsContent>
      </Tabs>
    </div>
  );
}

// ---------- Orders ----------
function OrdersAdmin() {
  const orders = useStore((s) => s.orders);
  const statuses: Order["status"][] = ["Pending", "Processing", "Completed", "Cancelled"];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {statuses.map((s) => (
          <div key={s} className="glass rounded-xl p-3">
            <div className="text-[10px] uppercase text-muted-foreground">{s}</div>
            <div className="font-display text-2xl font-black">{orders.filter((o) => o.status === s).length}</div>
          </div>
        ))}
      </div>
      {orders.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">No orders yet.</div>
      ) : (
        <div className="space-y-2">
          {orders.map((o) => (
            <div key={o.id} className="glass rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold">{o.productTitle}</div>
                  <div className="text-[11px] text-muted-foreground">#{o.id.slice(-8)} • {new Date(o.createdAt).toLocaleString()} • {o.category.toUpperCase()}</div>
                </div>
                <div className="text-right">
                  <div className="font-display font-black text-orange">{formatINR(o.price)}</div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                {Object.entries(o.details).map(([k, v]) => v && (
                  <div key={k} className="rounded-lg bg-surface px-2.5 py-1.5">
                    <div className="text-[9px] uppercase text-muted-foreground">{k}</div>
                    <div className="truncate font-medium">{v}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {statuses.map((s) => (
                  <Button
                    key={s}
                    size="sm"
                    variant={o.status === s ? "default" : "outline"}
                    className={o.status === s ? "brand-gradient text-primary-foreground" : ""}
                    onClick={() => store.updateOrderStatus(o.id, s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Products ----------
function ProductsAdmin() {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const [edit, setEdit] = useState<Product | null>(null);
  const [filter, setFilter] = useState<CategorySlug | "all">("all");
  const filtered = products.filter((p) => filter === "all" || p.categorySlug === filter);

  const newProduct = (): Product => ({
    id: `p_${Date.now()}`, categorySlug: filter === "all" ? "mlbb" : filter,
    title: "", price: 0, processingTime: "5–30 minutes",
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={filter} onValueChange={(v) => setFilter(v as any)}>
          <SelectTrigger className="w-48 bg-surface"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button onClick={() => setEdit(newProduct())} className="brand-gradient text-primary-foreground">
          <Plus className="mr-1 h-4 w-4" /> Add Product
        </Button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <div key={p.id} className="glass rounded-2xl p-3">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-surface-2">
                {p.image ? <img src={p.image} className="h-full w-full object-cover" alt="" /> : <ImageOff className="h-4 w-4 text-muted-foreground" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{p.title || "(untitled)"}</div>
                <div className="text-[10px] uppercase text-muted-foreground">{p.categorySlug} • {formatINR(p.price)}</div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <Switch checked={!p.hidden} onCheckedChange={(v) => store.upsertProduct({ ...p, hidden: !v })} />
                <span className="text-muted-foreground">{p.hidden ? "Hidden" : "Visible"}</span>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="outline" onClick={() => setEdit(p)}><Pencil className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="outline" onClick={() => { if (confirm("Delete?")) store.deleteProduct(p.id); }}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <ProductEditor product={edit} onClose={() => setEdit(null)} />
    </div>
  );
}

function ProductEditor({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const [draft, setDraft] = useState<Product | null>(product);
  const categories = useStore((s) => s.categories);
  useEffect(() => { setDraft(product); }, [product]);
  if (!product || !draft) return null;



  const save = () => {
    if (!draft.title.trim()) { toast.error("Title required"); return; }
    store.upsertProduct(draft);
    toast.success("Saved");
    onClose();
  };

  const onImage = async (file?: File | null) => {
    if (!file) return;
    setDraft({ ...draft, image: await fileToDataUrl(file) });
  };

  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="glass-strong max-w-lg border-white/10">
        <DialogHeader><DialogTitle className="font-display">Edit Product</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <ImageUpload value={draft.image} onChange={(v) => setDraft({ ...draft, image: v })} aspect="aspect-square" />
          <div className="grid grid-cols-2 gap-2">
            <Field label="Title"><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="bg-surface" /></Field>
            <Field label="Category">
              <Select value={draft.categorySlug} onValueChange={(v) => setDraft({ ...draft, categorySlug: v as CategorySlug })}>
                <SelectTrigger className="bg-surface"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Price (₹)"><Input type="number" value={draft.price} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} className="bg-surface" /></Field>
            <Field label="Processing Time"><Input value={draft.processingTime} onChange={(e) => setDraft({ ...draft, processingTime: e.target.value })} className="bg-surface" /></Field>
          </div>
          <Field label="Subtitle (optional)"><Input value={draft.subtitle ?? ""} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} className="bg-surface" /></Field>
          <Field label="Description"><Textarea value={draft.description ?? ""} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="bg-surface" /></Field>
          <Button onClick={save} className="w-full brand-gradient text-primary-foreground shadow-glow">Save Product</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------- Categories ----------
function CategoriesAdmin() {
  const categories = useStore((s) => s.categories);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {categories.map((c) => (
        <div key={c.slug} className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="font-display text-lg font-bold">{c.name}</div>
            <a href={`/category/${c.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg glass px-2.5 py-1 text-[11px]">
              <Eye className="h-3 w-3" /> Preview
            </a>
          </div>
          <div className="mt-3 space-y-3">
            <ImageUpload value={c.cover} onChange={(v) => store.updateCategory(c.slug, { cover: v })} aspect="aspect-[16/8]" />
            <Field label="Name"><Input value={c.name} onChange={(e) => store.updateCategory(c.slug, { name: e.target.value })} className="bg-surface" /></Field>
            <Field label="Tagline"><Input value={c.tagline} onChange={(e) => store.updateCategory(c.slug, { tagline: e.target.value })} className="bg-surface" /></Field>
            <Field label="Description"><Textarea value={c.description} onChange={(e) => store.updateCategory(c.slug, { description: e.target.value })} className="bg-surface" rows={3} /></Field>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Site ----------
function SiteAdmin() {
  const settings = useStore((s) => s.settings);
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4">
        <h3 className="mb-3 font-display text-lg font-bold">Brand & Contact</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Brand Name"><Input value={settings.brandName} onChange={(e) => store.updateSettings({ brandName: e.target.value })} className="bg-surface" /></Field>
          <Field label="Tagline"><Input value={settings.tagline} onChange={(e) => store.updateSettings({ tagline: e.target.value })} className="bg-surface" /></Field>
          <Field label="Contact Email"><Input value={settings.email} onChange={(e) => store.updateSettings({ email: e.target.value })} className="bg-surface" /></Field>
          <Field label="WhatsApp"><Input value={settings.whatsapp} onChange={(e) => store.updateSettings({ whatsapp: e.target.value })} className="bg-surface" /></Field>
          <Field label="Instagram URL"><Input value={settings.instagram} onChange={(e) => store.updateSettings({ instagram: e.target.value })} className="bg-surface" /></Field>
          <Field label="Facebook URL"><Input value={settings.facebook} onChange={(e) => store.updateSettings({ facebook: e.target.value })} className="bg-surface" /></Field>
          <Field label="YouTube URL"><Input value={settings.youtube} onChange={(e) => store.updateSettings({ youtube: e.target.value })} className="bg-surface" /></Field>
          <Field label="Announcement Bar"><Input value={settings.announcement} onChange={(e) => store.updateSettings({ announcement: e.target.value })} className="bg-surface" /></Field>
        </div>
        <div className="mt-3">
          <Label className="text-xs uppercase text-muted-foreground">Logo</Label>
          <div className="mt-1 max-w-[160px]">
            <ImageUpload value={settings.logo} onChange={(v) => store.updateSettings({ logo: v })} aspect="aspect-square" />
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-4">
        <h3 className="mb-1 font-display text-lg font-bold">Payment QR (GPay / UPI)</h3>
        <p className="mb-3 text-xs text-muted-foreground">Upload your GPay / PhonePe / UPI QR. Customers see this after they fill the order form and tap "Proceed to Payment". When they tap Done → Go, their order is auto-sent to your WhatsApp.</p>
        <div className="grid gap-3 sm:grid-cols-[200px,1fr]">
          <ImageUpload value={settings.paymentQR} onChange={(v) => store.updateSettings({ paymentQR: v })} aspect="aspect-square" />
          <div className="space-y-3">
            <Field label="UPI ID (optional, shown under QR)"><Input value={settings.paymentUpiId ?? ""} onChange={(e) => store.updateSettings({ paymentUpiId: e.target.value })} placeholder="yourname@upi" className="bg-surface" /></Field>
            <Field label="Payment Instructions Note"><Textarea value={settings.paymentNote ?? ""} onChange={(e) => store.updateSettings({ paymentNote: e.target.value })} className="bg-surface" rows={3} /></Field>
            <Field label="Admin WhatsApp (orders are sent here)"><Input value={settings.whatsapp} onChange={(e) => store.updateSettings({ whatsapp: e.target.value })} placeholder="+91 8974067194" className="bg-surface" /></Field>
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-4">
        <h3 className="mb-3 font-display text-lg font-bold">Hero Banners</h3>
        <div className="space-y-4">
          {settings.heroBanners.map((b) => (
            <div key={b.id} className="rounded-xl bg-surface p-3">
              <ImageUpload value={b.image} onChange={(v) => store.updateBanner(b.id, { image: v })} aspect="aspect-[16/8]" />
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <Field label="Title"><Input value={b.title} onChange={(e) => store.updateBanner(b.id, { title: e.target.value })} className="bg-surface-2" /></Field>
                <Field label="CTA Label"><Input value={b.cta} onChange={(e) => store.updateBanner(b.id, { cta: e.target.value })} className="bg-surface-2" /></Field>
                <div className="sm:col-span-2"><Field label="Subtitle"><Input value={b.subtitle} onChange={(e) => store.updateBanner(b.id, { subtitle: e.target.value })} className="bg-surface-2" /></Field></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- Content (FAQs + reviews) ----------
function ContentAdmin() {
  const settings = useStore((s) => s.settings);
  const setFaqs = (faqs: typeof settings.faqs) => store.updateSettings({ faqs });
  const setReviews = (reviews: typeof settings.reviews) => store.updateSettings({ reviews });
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold">FAQs</h3>
          <Button size="sm" onClick={() => setFaqs([...settings.faqs, { q: "", a: "" }])}><Plus className="mr-1 h-3 w-3" /> Add</Button>
        </div>
        <div className="space-y-2">
          {settings.faqs.map((f, i) => (
            <div key={i} className="rounded-xl bg-surface p-3">
              <Input className="bg-surface-2" placeholder="Question" value={f.q} onChange={(e) => setFaqs(settings.faqs.map((x, k) => k === i ? { ...x, q: e.target.value } : x))} />
              <Textarea className="mt-2 bg-surface-2" placeholder="Answer" value={f.a} onChange={(e) => setFaqs(settings.faqs.map((x, k) => k === i ? { ...x, a: e.target.value } : x))} />
              <Button size="sm" variant="outline" className="mt-2" onClick={() => setFaqs(settings.faqs.filter((_, k) => k !== i))}><Trash2 className="mr-1 h-3 w-3" /> Remove</Button>
            </div>
          ))}
        </div>
      </div>
      <div className="glass rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold">Reviews</h3>
          <Button size="sm" onClick={() => setReviews([...settings.reviews, { name: "", text: "", rating: 5 }])}><Plus className="mr-1 h-3 w-3" /> Add</Button>
        </div>
        <div className="space-y-2">
          {settings.reviews.map((r, i) => (
            <div key={i} className="rounded-xl bg-surface p-3 space-y-2">
              <Input className="bg-surface-2" placeholder="Name" value={r.name} onChange={(e) => setReviews(settings.reviews.map((x, k) => k === i ? { ...x, name: e.target.value } : x))} />
              <Textarea className="bg-surface-2" placeholder="Review" value={r.text} onChange={(e) => setReviews(settings.reviews.map((x, k) => k === i ? { ...x, text: e.target.value } : x))} />
              <Input type="number" min={1} max={5} className="bg-surface-2 w-24" value={r.rating} onChange={(e) => setReviews(settings.reviews.map((x, k) => k === i ? { ...x, rating: Number(e.target.value) } : x))} />
              <Button size="sm" variant="outline" onClick={() => setReviews(settings.reviews.filter((_, k) => k !== i))}><Trash2 className="mr-1 h-3 w-3" /> Remove</Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- shared ----------
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function ImageUpload({ value, onChange, aspect }: { value?: string; onChange: (v: string | undefined) => void; aspect: string }) {
  const id = `up_${Math.random().toString(36).slice(2, 7)}`;
  return (
    <div className={`relative overflow-hidden rounded-xl border border-dashed border-white/15 bg-surface-2 ${aspect}`}>
      {value ? (
        <>
          <img src={value} alt="" className="h-full w-full object-cover" />
          <button onClick={() => onChange(undefined)} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-lg bg-black/60 text-white">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </>
      ) : (
        <label htmlFor={id} className="grid h-full w-full cursor-pointer place-items-center text-muted-foreground">
          <div className="text-center">
            <Upload className="mx-auto h-6 w-6" />
            <div className="mt-1 text-[11px]">Upload image</div>
          </div>
        </label>
      )}
      <input id={id} type="file" accept="image/*" className="hidden"
        onChange={async (e) => { const f = e.target.files?.[0]; if (f) onChange(await fileToDataUrl(f)); e.target.value = ""; }} />
    </div>
  );
}
