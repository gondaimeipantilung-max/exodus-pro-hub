import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useStore, formatINR } from "@/lib/store";
import { CategoryTile } from "@/components/CategoryTile";
import { Star, ChevronRight, ChevronLeft, Zap, ShieldCheck, Clock, HeadphonesIcon } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EXODUS Official Store — Game Top-Ups, YT Premium & IG Growth" },
      { name: "description", content: "Premium gaming recharge store. Instant MLBB diamonds, BGMI UC, YouTube Premium and Instagram services. Fast, safe and trusted in India." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { categories, products, settings } = useStore((s) => ({ categories: s.categories, products: s.products, settings: s.settings }));
  const trending = products.filter((p) => !p.hidden).slice(0, 6);

  const [slide, setSlide] = useState(0);
  const banners = settings.heroBanners;
  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [banners.length]);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Hero slider */}
      <section className="relative overflow-hidden rounded-3xl glass-strong">
        <div className="relative h-[260px] sm:h-[340px]">
          {banners.map((b, i) => (
            <div
              key={b.id}
              className={`absolute inset-0 transition-opacity duration-700 ${i === slide ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            >
              {b.image ? (
                <img src={b.image} alt={b.title} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="absolute inset-0 brand-gradient opacity-90" />
              )}
              <div className="absolute inset-0 bg-gradient-to-tr from-background via-background/70 to-transparent" />
              <div className="relative flex h-full flex-col justify-end p-5 sm:p-8">
                <div className="inline-flex w-fit items-center gap-1 rounded-full bg-orange/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-orange backdrop-blur">
                  <Zap className="h-3 w-3" /> Limited Offer
                </div>
                <h1 className="mt-3 max-w-md font-display text-3xl font-black leading-tight sm:text-4xl">
                  {b.title}
                </h1>
                <p className="mt-2 max-w-md text-sm text-muted-foreground">{b.subtitle}</p>
                <a href="#categories" className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-xl brand-gradient px-4 py-2 text-sm font-semibold text-primary-foreground shadow-glow">
                  {b.cta} <ChevronRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          ))}
          <button onClick={() => setSlide((s) => (s - 1 + banners.length) % banners.length)} className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full glass-strong">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={() => setSlide((s) => (s + 1) % banners.length)} className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full glass-strong">
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {banners.map((_, i) => (
              <button key={i} onClick={() => setSlide(i)} className={`h-1.5 rounded-full transition-all ${i === slide ? "w-6 bg-orange" : "w-1.5 bg-white/30"}`} />
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { i: Zap, t: "Instant Delivery" },
          { i: ShieldCheck, t: "100% Safe" },
          { i: Clock, t: "24/7 Support" },
          { i: HeadphonesIcon, t: "Trusted Brand" },
        ].map(({ i: Icon, t }) => (
          <div key={t} className="glass flex items-center gap-2 rounded-xl p-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-orange/15 text-orange">
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 text-xs font-semibold leading-tight">{t}</div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section id="categories">
        <SectionTitle title="Categories" subtitle="Pick your service" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.map((c) => (
            <CategoryTile key={c.slug} category={c} />
          ))}
        </div>
      </section>

      {/* Trending */}
      <section>
        <SectionTitle title="Trending Now" subtitle="Most ordered this week" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {trending.map((p) => {
            const cat = categories.find((c) => c.slug === p.categorySlug)!;
            return (
              <Link key={p.id} to="/category/$slug" params={{ slug: p.categorySlug }}
                className="group relative overflow-hidden rounded-2xl glass p-3 transition-all hover:-translate-y-0.5 hover:shadow-glow">
                <div className={`mb-3 grid aspect-square place-items-center rounded-xl bg-gradient-to-br ${cat.accent}`}>
                  {p.image ? <img src={p.image} className="h-full w-full rounded-xl object-cover" alt="" /> :
                    <div className="font-display text-2xl font-black text-white/80">{cat.name.charAt(0)}</div>}
                </div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-orange">{cat.name}</div>
                <div className="line-clamp-2 text-sm font-semibold leading-tight">{p.title}</div>
                <div className="mt-1.5 font-display text-base font-black text-brand-gradient">{formatINR(p.price)}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Reviews */}
      <section>
        <SectionTitle title="Loved by Players" subtitle="Real reviews from real customers" />
        <div className="grid gap-3 sm:grid-cols-3">
          {settings.reviews.map((r, i) => (
            <div key={i} className="glass rounded-2xl p-4">
              <div className="flex gap-0.5">
                {Array.from({ length: r.rating }).map((_, k) => (
                  <Star key={k} className="h-3.5 w-3.5 fill-orange text-orange" />
                ))}
              </div>
              <p className="mt-2 text-sm leading-relaxed">{r.text}</p>
              <div className="mt-3 text-xs font-semibold text-muted-foreground">— {r.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section>
        <SectionTitle title="Questions" subtitle="Everything you need to know" />
        <div className="glass rounded-2xl p-2">
          <Accordion type="single" collapsible className="w-full">
            {settings.faqs.map((f, i) => (
              <AccordionItem key={i} value={`f${i}`} className="border-white/5">
                <AccordionTrigger className="px-3 text-left text-sm font-semibold hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent className="px-3 text-sm text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </div>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-display text-xl font-black tracking-tight sm:text-2xl">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  );
}
