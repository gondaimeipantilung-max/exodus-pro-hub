import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  useCategories, useHeroBanners, useProducts, useSiteSettings, useReviews, useFaqs, formatINR,
} from "@/lib/db";
import { catAccent } from "@/lib/store";
import { CategoryTile } from "@/components/CategoryTile";
import { Star, ChevronRight, ChevronLeft, Zap, ShieldCheck, Clock, Search, Users, Trophy, MapPin, Wallet, ArrowRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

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
  const nav = useNavigate();
  const { data: categories = [] } = useCategories();
  const { data: products = [] } = useProducts();
  const { data: banners = [] } = useHeroBanners();
  const { data: reviews = [] } = useReviews();
  const { data: faqs = [] } = useFaqs();
  const { data: settings } = useSiteSettings();

  const [search, setSearch] = useState("");
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [banners.length]);

  const visible = products.filter((p) => !p.hidden);
  const trending = useMemo(() => {
    if (!search.trim()) return visible.slice(0, 12);
    const q = search.toLowerCase();
    return visible.filter((p) =>
      p.title.toLowerCase().includes(q) || (p.category_slug ?? "").toLowerCase().includes(q)
    ).slice(0, 20);
  }, [visible, search]);

  const activeUsersLabel = (settings as { active_users_label?: string } | undefined)?.active_users_label ?? "1.7K";

  return (
    <div className="space-y-8 animate-fade-up pb-8">
      {/* Hero slider - Full width premium banner */}
      {banners.length > 0 && (
        <section className="relative overflow-hidden rounded-3xl glass-strong shadow-neon -mx-4 px-4">
          <div className="relative h-[240px] sm:h-[360px]">
            {banners.map((b, i) => (
              <div key={b.id} className={`absolute inset-0 transition-opacity duration-700 ${i === slide ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
                {b.image_url ? (
                  <img src={b.image_url} alt={b.title ?? ""} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="absolute inset-0 brand-gradient opacity-90" />
                )}
                <div className="absolute inset-0 bg-gradient-to-tr from-background via-background/50 to-transparent" />
                <div className="relative flex h-full flex-col justify-end p-6 sm:p-10">
                  <div className="inline-flex w-fit items-center gap-1 rounded-full glass-neon px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-neon mb-4">
                    <Zap className="h-3.5 w-3.5" /> Limited Time
                  </div>
                  {b.title && <h1 className="max-w-lg font-display text-3xl sm:text-5xl font-black leading-tight">{b.title}</h1>}
                  {b.subtitle && <p className="mt-3 max-w-md text-sm sm:text-base text-muted-foreground">{b.subtitle}</p>}
                  {b.cta_label && (
                    <a href={b.cta_href ?? "#exclusive-offers"} className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl brand-gradient px-5 py-3 text-sm sm:text-base font-semibold text-primary-foreground shadow-neon hover:shadow-lg transition-all hover:-translate-y-0.5">
                      {b.cta_label} <ChevronRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
            {banners.length > 1 && (
              <>
                <button onClick={() => setSlide((s) => (s - 1 + banners.length) % banners.length)} className="absolute left-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full glass-strong hover:glass-neon transition-all"><ChevronLeft className="h-5 w-5" /></button>
                <button onClick={() => setSlide((s) => (s + 1) % banners.length)} className="absolute right-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full glass-strong hover:glass-neon transition-all"><ChevronRight className="h-5 w-5" /></button>
                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                  {banners.map((_, i) => (
                    <button key={i} onClick={() => setSlide(i)} className={`h-2 rounded-full transition-all ${i === slide ? "w-8 bg-neon" : "w-2 bg-white/30"}`} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* Search bar */}
      <div className="relative sticky top-20 z-20">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neon" />
        <Input
          id="search-input"
          placeholder="Search games, packages, services…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="glass border-neon/20 pl-11 h-12 text-base font-medium shadow-neon"
        />
      </div>

      {/* Trust badges */}
      <section className="grid grid-cols-3 gap-2">
        {[
          { i: Zap, t: "Instant", d: "30 secs" },
          { i: ShieldCheck, t: "100% Safe", d: "Verified" },
          { i: Clock, t: "24/7 Support", d: "Always here" },
        ].map(({ i: Icon, t, d }) => (
          <div key={t} className="glass flex flex-col items-center gap-1 rounded-2xl p-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg glass-neon text-neon">
              <Icon className="h-4 w-4" />
            </div>
            <div className="text-center text-[11px] font-semibold leading-tight">{t}</div>
            <div className="text-[9px] text-muted-foreground">{d}</div>
          </div>
        ))}
      </section>

      {/* Exclusive Offers - Premium section */}
      {trending.length > 0 && (
        <section id="exclusive-offers">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight">Exclusive Offers</h2>
              <p className="text-xs text-muted-foreground mt-1">Limited time deals on featured products - grab them before they're gone!</p>
            </div>
            {search.length === 0 && (
              <Link to="#categories" className="flex items-center gap-1 text-xs font-semibold text-neon hover:underline">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {trending.slice(0, search ? 20 : 8).map((p) => {
              const accent = catAccent(p.category_slug);
              const cat = categories.find((c) => c.slug === p.category_slug);
              return (
                <Link
                  key={p.id}
                  to="/category/$slug"
                  params={{ slug: p.category_slug }}
                  className="group relative overflow-hidden rounded-2xl glass hover:glass-strong transition-all duration-300 hover:shadow-neon hover:-translate-y-1"
                >
                  {/* Card image container */}
                  <div className={`relative aspect-square bg-gradient-to-br ${accent} overflow-hidden`}>
                    {p.image_url ? (
                      <img src={p.image_url} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300" alt={p.title} />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <div className="font-display text-4xl font-black text-white/30">{(cat?.name ?? "?").charAt(0)}</div>
                      </div>
                    )}
                    {/* Overlay gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                    
                    {/* PROMO badge */}
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center rounded-full bg-neon text-primary-foreground text-[10px] font-black px-3 py-1 shadow-neon">
                        PROMO
                      </span>
                    </div>
                  </div>

                  {/* Card info */}
                  <div className="p-3">
                    <div className="text-[9px] font-bold uppercase tracking-widest text-neon mb-1">{cat?.name ?? p.category_slug}</div>
                    <div className="line-clamp-2 text-sm font-semibold leading-tight mb-2">{p.title}</div>
                    <div className="font-display text-lg font-black text-brand-gradient">{formatINR(p.price)}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Categories Grid */}
      <section id="categories">
        <div className="mb-5">
          <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight">All Categories</h2>
          <p className="text-xs text-muted-foreground mt-1">Pick your service</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => <CategoryTile key={c.slug} category={c} />)}
        </div>
      </section>

      {/* More products - horizontal scroll on mobile */}
      {trending.length > 8 && search.length === 0 && (
        <section>
          <div className="mb-5">
            <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight">Trending Now</h2>
            <p className="text-xs text-muted-foreground mt-1">Most ordered this week</p>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x scrollbar-none sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible">
            {trending.slice(8, 20).map((p) => {
              const accent = catAccent(p.category_slug);
              const cat = categories.find((c) => c.slug === p.category_slug);
              return (
                <Link
                  key={p.id}
                  to="/category/$slug"
                  params={{ slug: p.category_slug }}
                  className="group relative min-w-[150px] sm:min-w-0 snap-start overflow-hidden rounded-2xl glass hover:glass-strong transition-all hover:shadow-neon hover:-translate-y-0.5"
                >
                  <div className={`mb-3 grid aspect-square place-items-center rounded-xl bg-gradient-to-br ${accent} overflow-hidden`}>
                    {p.image_url ? <img src={p.image_url} className="h-full w-full object-cover group-hover:scale-105 transition-transform" alt="" /> :
                      <div className="font-display text-3xl font-black text-white/60">{(cat?.name ?? "?").charAt(0)}</div>}
                  </div>
                  <div className="px-3 pb-3">
                    <div className="text-[9px] font-medium uppercase tracking-wider text-neon">{cat?.name ?? p.category_slug}</div>
                    <div className="line-clamp-2 text-sm font-semibold leading-tight mt-1">{p.title}</div>
                    <div className="mt-2 font-display text-base font-black text-brand-gradient">{formatINR(p.price)}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <section>
          <div className="mb-5">
            <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight">Loved by Players</h2>
            <p className="text-xs text-muted-foreground mt-1">Real reviews from real customers</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {reviews.slice(0, 3).map((r) => (
              <div key={r.id} className="glass rounded-2xl p-4 hover:glass-strong transition-all">
                <div className="flex gap-0.5">
                  {Array.from({ length: r.rating }).map((_, k) => <Star key={k} className="h-4 w-4 fill-neon text-neon" />)}
                </div>
                <p className="mt-3 text-sm leading-relaxed">{r.text}</p>
                <div className="mt-4 text-xs font-semibold text-muted-foreground">— {r.name}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section>
          <div className="mb-5">
            <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight">Questions</h2>
            <p className="text-xs text-muted-foreground mt-1">Everything you need to know</p>
          </div>
          <div className="glass rounded-2xl p-1">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((f) => (
                <AccordionItem key={f.id} value={f.id} className="border-white/5">
                  <AccordionTrigger className="px-4 py-3 text-left text-sm font-semibold hover:no-underline">{f.question}</AccordionTrigger>
                  <AccordionContent className="px-4 pb-3 text-sm text-muted-foreground">{f.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}
    </div>
  );
}
