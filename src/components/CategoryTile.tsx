import { Link } from "@tanstack/react-router";
import type { Category } from "@/lib/store";
import { ImageOff } from "lucide-react";

export function CategoryTile({ category }: { category: Category }) {
  return (
    <Link
      to="/category/$slug"
      params={{ slug: category.slug }}
      className="group relative block overflow-hidden rounded-2xl glass transition-all hover:-translate-y-0.5 hover:shadow-glow"
    >
      <div className={`relative aspect-[4/5] w-full bg-gradient-to-br ${category.accent}`}>
        {category.cover ? (
          <img src={category.cover} alt={category.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-white/70">
            <div className="text-center">
              <ImageOff className="mx-auto h-8 w-8 opacity-60" />
              <div className="mt-2 text-[10px] uppercase tracking-widest opacity-70">Image placeholder</div>
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute left-3 top-3 rounded-full bg-orange px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow-glow">
          Trending
        </div>
        <div className="absolute inset-x-0 bottom-0 p-3">
          <div className="font-display text-base font-extrabold leading-tight">{category.name}</div>
          <div className="text-[11px] text-muted-foreground">{category.tagline}</div>
        </div>
      </div>
    </Link>
  );
}
