import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useStore, formatINR, type Product, type CategorySlug } from "@/lib/store";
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
  const category = useStore((s) => s.categories.find((c) => c.slug === slug as CategorySlug));
  const products = useStore((s) => s.products.filter((p) => p.categorySlug === slug && !p.hidden));
  const [selected, setSelected] = useState<Product | null>(null);
  const [q, setQ] = useState("");

  if (!category) throw notFound();

  const filtered = useMemo(
    () => products.filter((p) => p.title.toLowerCase().includes(q.toLowerCase())),
    [products, q]
  );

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

      {/* Cover + intro */}
      <section className="overflow-hidden rounded-3xl glass-strong">
        <div className={`relative aspect-[16/8] w-full bg-gradient-to-br ${category.accent}`}>
          {category.cover ? (
            <img src={category.cover} alt={category.name} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-white/70">
              <ImageOff className="h-10 w-10 opacity-60" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            <div className="text-[11px] font-bold uppercase tracking-widest text-orange">{category.tagline}</div>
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
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{category.description}</p>
        </div>
      </section>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={`Search ${category.name} packages…`}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="bg-surface pl-9"
        />
      </div>

      {/* Products */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-xl font-black">Packages</h2>
          <div className="text-xs text-muted-foreground">{filtered.length} items</div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article key={p.id} className="group relative overflow-hidden rounded-2xl glass p-4 transition-all hover:-translate-y-0.5 hover:shadow-glow">
              <div className="flex items-center gap-3">
                <div className={`relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br ${category.accent}`}>
                  {p.image ? (
                    <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                  ) : (
                    <span className="font-display text-xl font-black text-white/90">{category.name.charAt(0)}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold leading-tight">{p.title}</div>
                  {p.subtitle && <div className="truncate text-[11px] text-muted-foreground">{p.subtitle}</div>}
                  <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> {p.processingTime}
                  </div>
                </div>
              </div>
              {p.description && (
                <p className="mt-3 line-clamp-2 text-xs text-muted-foreground">{p.description}</p>
              )}
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="font-display text-xl font-black text-brand-gradient">{formatINR(p.price)}</div>
                <Button size="sm" onClick={() => setSelected(p)} className="brand-gradient text-primary-foreground shadow-glow">
                  Buy Now
                </Button>
              </div>
            </article>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">No packages match your search.</div>
        )}
      </section>

      <OrderForm product={selected} open={!!selected} onClose={() => setSelected(null)} />
    </div>
  );
}
