import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useCategory, useProducts, formatINR, type Product } from "@/lib/db";
import { catAccent } from "@/lib/store";
import { OrderForm } from "@/components/OrderForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Clock, ShieldCheck, Zap, Award, Headphones, Search, ImageOff, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/category/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.toUpperCase()} — Exodus Official Store` },
      { name: "description", content: `Browse ${params.slug} packages with instant delivery and safe processing.` },
    ],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { data: category, isLoading: catLoading } = useCategory(slug);
  const { data: allProducts = [] } = useProducts(slug);
  const [selected, setSelected] = useState<Product | null>(null);
  const [q, setQ] = useState("");
  const [activeGroup, setActiveGroup] = useState<string>("all");

  if (!catLoading && !category) throw notFound();
  if (!category) return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;

  const visible = allProducts.filter((p) => !p.hidden);
  const groups = Array.from(new Set(visible.map((p) => p.pack_group).filter(Boolean))) as string[];

  const filtered = useMemo(() => {
    return visible
      .filter((p) => (activeGroup === "all" ? true : p.pack_group === activeGroup))
      .filter((p) => p.title.toLowerCase().includes(q.toLowerCase()));
  }, [visible, q, activeGroup]);

  const accent = catAccent(category.slug);
  const badges = [
    { i: Clock, t: "Fast Processing" },
    { i: ShieldCheck, t: "Safe & Secure" },
    { i: Award, t: "Official Source" },
    { i: Zap, t: "Quick Delivery" },
    { i: Headphones, t: "24/7 Support" },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      <Link to="/" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </Link>

      {/* Cover */}
      <section className="overflow-hidden rounded-3xl glass-strong">
        <div className={`relative aspect-[16/8] w-full bg-gradient-to-br ${accent}`}>
          {category.cover_url ? (
            <img src={category.cover_url} alt={category.name} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-white/70"><ImageOff className="h-10 w-10 opacity-60" /></div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            {category.tagline && <div className="text-[11px] font-bold uppercase tracking-widest text-orange">{category.tagline}</div>}
            <h1 className="font-display text-3xl font-black leading-tight sm:text-4xl">{category.name}</h1>
          </div>
        </div>
        <div className="p-5">
          <div className="flex flex-wrap gap-2">
            {badges.map(({ i: Icon, t }) => (
              <div key={t} className="inline-flex items-center gap-1.5 rounded-full bg-orange/12 px-3 py-1 text-[11px] font-semibold text-orange">
                <Icon className="h-3 w-3" /> {t}
              </div>
            ))}
          </div>
          {category.description && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{category.description}</p>}
        </div>
      </section>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder={`Search ${category.name} packages…`} value={q} onChange={(e) => setQ(e.target.value)} className="bg-surface pl-9" />
      </div>

      {/* Pack group tabs — "Select Package" */}
      {groups.length > 0 && (
        <div>
          <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-orange">Select Package</div>
          <div className="flex flex-wrap gap-2">
            <GroupChip active={activeGroup === "all"} onClick={() => setActiveGroup("all")}>All</GroupChip>
            {groups.map((g) => (
              <GroupChip key={g} active={activeGroup === g} onClick={() => setActiveGroup(g)}>{g}</GroupChip>
            ))}
          </div>
        </div>
      )}

      {/* Products */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-xl font-black">{category.slug === "accounts" ? "Available Accounts" : "Packages"}</h2>
          <div className="text-xs text-muted-foreground">{filtered.length} items</div>
        </div>

        {category.slug === "accounts" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filtered.map((p) => (
              <article key={p.id} className="group overflow-hidden rounded-3xl glass shadow-neon transition-all hover:-translate-y-0.5">
                <div className={`relative aspect-[4/3] w-full bg-gradient-to-br ${accent}`}>
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center text-white/60 font-display text-4xl font-black">{p.title.charAt(0)}</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                  <div className="absolute left-3 top-3 rounded-full glass-neon px-2.5 py-0.5 text-[10px] font-bold uppercase text-neon">Preview</div>
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <div className="font-display text-lg font-black leading-tight">{p.title}</div>
                    {p.subtitle && <div className="text-[11px] text-muted-foreground">{p.subtitle}</div>}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Price</div>
                    <div className="font-display text-2xl font-black text-brand-gradient">{formatINR(p.price)}</div>
                  </div>
                  <Button size="sm" onClick={() => setSelected(p)} className="brand-gradient text-primary-foreground shadow-neon">Buy Account</Button>
                </div>
                {p.description && <p className="px-4 pb-4 text-xs text-muted-foreground">{p.description}</p>}
              </article>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <article key={p.id} className="group relative overflow-hidden rounded-2xl glass p-4 transition-all hover:-translate-y-0.5 hover:shadow-neon">
                <div className="flex items-center gap-3">
                  <div className={`relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br ${accent}`}>
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.title} className="h-full w-full object-cover" />
                    ) : (
                      <span className="font-display text-xl font-black text-white/90">{category.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold leading-tight">{p.title}</div>
                    {p.subtitle && <div className="truncate text-[11px] text-muted-foreground">{p.subtitle}</div>}
                    {p.processing_time && (
                      <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" /> {p.processing_time}
                      </div>
                    )}
                  </div>
                </div>
                {p.description && (<p className="mt-3 line-clamp-2 text-xs text-muted-foreground">{p.description}</p>)}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="font-display text-xl font-black text-brand-gradient">{formatINR(p.price)}</div>
                  <Button size="sm" onClick={() => setSelected(p)} className="brand-gradient text-primary-foreground shadow-neon">
                    Buy Now
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
        {filtered.length === 0 && (
          <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">No packages match your search.</div>
        )}
      </section>

      <OrderForm product={selected} open={!!selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function GroupChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
        active ? "brand-gradient text-primary-foreground shadow-glow" : "glass text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
