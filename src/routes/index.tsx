import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  useCategories, useHeroBanners, useProducts, useSiteSettings, useReviews, useFaqs, formatINR,
} from "@/lib/db";
import { catAccent } from "@/lib/store";
import { CategoryTile } from "@/components/CategoryTile";
import { Star, ChevronRight, ChevronLeft, Zap, ShieldCheck, Clock, Search, Users, Trophy, MapPin, Wallet } from "lucide-react";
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
    if (!search.trim()) return visible.slice(0, 8);
    const q = search.toLowerCase();
    return visible.filter((p) =>
      p.title.toLowerCase().includes(q) || (p.category_slug ?? "").toLowerCase().includes(q)
    ).slice(0, 12);
  }, [visible, search]);

  const activeUsersLabel = (settings as { active_users_label?: string } | undefined)?.active_users_label ?? "1.7K";

  const actionTiles = [
    { label: "Search Game", icon: Search, tone: "brand", onClick: () => document.getElementById("search-input")?.focus() },
    { label: "Active Users", icon: Users, tone: "neon", badge: activeUsersLabel, onClick: () => toast.success(`${activeUsersLabel} players online right now`) },
    { label: "Leaderboard", icon: Trophy, tone: "orange", onClick: () => nav({ to: "/leaderboard" }) },
    { label: "Add Wallet", icon: Wallet, tone: "brand", onClick: () => toast.info("Wallet — coming soon") },
  ] as const;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Hero slider */}
      {banners.length > 0 && (
        <section className="relative overflow-hidden rounded-3xl glass-strong shadow-neon">
          <div className="relative h-[220px] sm:h-[320px]">
            {banners.map((b, i) => (
              <div key={b.id} className={`absolute inset-0 transition-opacity duration-700 ${i === slide ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
                {b.image_url ? (
                  <img src={b.image_url} alt={b.title ?? ""} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="absolute inset-0 brand-gradient opacity-90" />
                )}
                <div className="absolute inset-0 bg-gradient-to-tr from-background via-background/60 to-transparent" />
                <div className="relative flex h-full flex-col justify-end p-5 sm:p-8">
                  <div className="inline-flex w-fit items-center gap-1 rounded-full glass-neon px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-neon">
                    <Zap className="h-3 w-3" /> Featured
                  </div>
                  {b.title && <h1 className="mt-3 max-w-md font-display text-2xl font-black leading-tight sm:text-4xl">{b.title}</h1>}
                  {b.subtitle && <p className="mt-2 max-w-md text-sm text-muted-foreground">{b.subtitle}</p>}
                  {b.cta_label && (
                    <a href={b.cta_href ?? "#categories"} className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-xl brand-gradient px-4 py-2 text-sm font-semibold text-primary-foreground shadow-neon">
                      {b.cta_label} <ChevronRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
            {banners.length > 1 && (
              <>
                <button onClick={() => setSlide((s) => (s - 1 + banners.length) % banners.length)} className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full glass-strong"><ChevronLeft className="h-4 w-4" /></button>
                <button onClick={() => setSlide((s) => (s + 1) % banners.length)} className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full glass-strong"><ChevronRight className="h-4 w-4" /></button>
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                  {banners.map((_, i) => (
                    <button key={i} onClick={() => setSlide(i)} className={`h-1.5 rounded-full transition-all ${i === slide ? "w-6 bg-neon" : "w-1.5 bg-white/30"}`} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* Search bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neon" />
        <Input
          id="search-input"
          placeholder="Search games, packages, services…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="glass border-neon/20 pl-9 h-11 text-sm"
        />
      </div>

      {/* 4 action tiles */}
      <section className="grid grid-cols-4 gap-2 sm:gap-3">
        {actionTiles.map((tile) => {
          const Icon = tile.icon;
          const bg = tile.tone === "orange" ? "orange-gradient" : tile.tone === "neon" ? "glass-neon" : "brand-gradient";
          const text = tile.tone === "neon" ? "text-neon" : "text-primary-foreground";
          return (
            <button
              key={tile.label}
              onClick={tile.onClick}
              className={`relative flex flex-col items-center justify-center gap-1.5 rounded-2xl ${bg} px-2 py-3 shadow-neon transition-transform hover:-translate-y-0.5`}
            >
              <Icon className={`h-5 w-5 ${text}`} />
              <span className={`text-[10px] font-bold uppercase tracking-wider ${text} text-center leading-tight`}>{tile.label}</span>
              {"badge" in tile && tile.badge && (
                <span className="absolute -top-1.5 -right-1.5 rounded-full bg-orange px-1.5 py-0.5 text-[9px] font-black text-background shadow-neon">
                  {tile.badge}
                </span>
              )}
            </button>
          );
        })}
      </section>

      {/* Trust strip */}
      <section className="grid grid-cols-3 gap-2">
        {[
          { i: Zap, t: "Instant" },
          { i: ShieldCheck, t: "100% Safe" },
          { i: Clock, t: "24/7 Support" },
        ].map(({ i: Icon, t }) => (
          <div key={t} className="glass flex items-center gap-2 rounded-xl p-2.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg glass-neon text-neon">
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 text-[11px] font-semibold leading-tight">{t}</div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section id="categories">
        <SectionTitle title="Categories" subtitle="Pick your service" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => <CategoryTile key={c.slug} category={c} />)}
        </div>
      </section>

      {/* Trending */}
      {trending.length > 0 && (
        <section>
          <SectionTitle title={search ? "Search Results" : "Trending Now"} subtitle={search ? `${trending.length} items` : "Most ordered this week"} />
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x scrollbar-none sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible">
            {trending.map((p) => {
              const accent = catAccent(p.category_slug);
              const cat = categories.find((c) => c.slug === p.category_slug);
              return (
                <Link key={p.id} to="/category/$slug" params={{ slug: p.category_slug }}
                  className="group relative min-w-[160px] sm:min-w-0 snap-start overflow-hidden rounded-2xl glass p-3 transition-all hover:-translate-y-0.5 hover:shadow-neon">
                  <div className={`mb-3 grid aspect-square place-items-center rounded-xl bg-gradient-to-br ${accent}`}>
                    {p.image_url ? <img src={p.image_url} className="h-full w-full rounded-xl object-cover" alt="" /> :
                      <div className="font-display text-2xl font-black text-white/80">{(cat?.name ?? "?").charAt(0)}</div>}
                  </div>
                  <div className="text-[10px] font-medium uppercase tracking-wider text-neon">{cat?.name ?? p.category_slug}</div>
                  <div className="line-clamp-2 text-sm font-semibold leading-tight">{p.title}</div>
                  <div className="mt-1.5 font-display text-base font-black text-brand-gradient">{formatINR(p.price)}</div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <section>
          <SectionTitle title="Loved by Players" subtitle="Real reviews from real customers" />
          <div className="grid gap-3 sm:grid-cols-3">
            {reviews.map((r) => (
              <div key={r.id} className="glass rounded-2xl p-4">
                <div className="flex gap-0.5">
                  {Array.from({ length: r.rating }).map((_, k) => <Star key={k} className="h-3.5 w-3.5 fill-neon text-neon" />)}
                </div>
                <p className="mt-2 text-sm leading-relaxed">{r.text}</p>
                <div className="mt-3 text-xs font-semibold text-muted-foreground">— {r.name}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section>
          <SectionTitle title="Questions" subtitle="Everything you need to know" />
          <div className="glass rounded-2xl p-2">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((f) => (
                <AccordionItem key={f.id} value={f.id} className="border-white/5">
                  <AccordionTrigger className="px-3 text-left text-sm font-semibold hover:no-underline">{f.question}</AccordionTrigger>
                  <AccordionContent className="px-3 text-sm text-muted-foreground">{f.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}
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
