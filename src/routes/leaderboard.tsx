// Leaderboard — top players by completed order volume (past week + today).
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useAllOrders } from "@/lib/db";
import { Trophy, Medal, Crown } from "lucide-react";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({ meta: [{ title: "Leaderboard — EXODUS" }] }),
  component: LeaderboardPage,
});

function LeaderboardPage() {
  const { data: orders = [], isLoading } = useAllOrders();
  const [tab, setTab] = useState<"today" | "week">("week");

  const ranks = useMemo(() => {
    const now = Date.now();
    const cutoff = now - (tab === "today" ? 24 : 24 * 7) * 3600 * 1000;
    const map = new Map<string, { name: string; amount: number; orders: number }>();
    for (const o of orders) {
      const t = new Date(o.created_at).getTime();
      if (t < cutoff) continue;
      if ((o.order_status ?? o.status) !== "completed") continue;
      const key = o.game_uid || o.customer_name || o.user_id || "unknown";
      const cur = map.get(key) ?? { name: o.customer_name || o.game_uid || "Anonymous", amount: 0, orders: 0 };
      cur.amount += Number(o.amount ?? 0);
      cur.orders += 1;
      map.set(key, cur);
    }
    return Array.from(map.entries())
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 25);
  }, [orders, tab]);

  return (
    <div className="space-y-6 animate-fade-up">
      <header className="glass-strong rounded-3xl p-5 shadow-neon">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl brand-gradient shadow-neon">
            <Trophy className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-black">Leaderboard</h1>
            <p className="text-xs text-muted-foreground">Top diamond recharges</p>
          </div>
        </div>
        <div className="mt-4 inline-flex rounded-xl glass p-1">
          {(["today", "week"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${tab === t ? "brand-gradient text-primary-foreground shadow-neon" : "text-muted-foreground"}`}
            >{t === "today" ? "Today" : "Past 7 Days"}</button>
          ))}
        </div>
      </header>

      {isLoading ? (
        <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">Loading…</div>
      ) : ranks.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">
          No completed orders yet. Be the first legend.
        </div>
      ) : (
        <div className="space-y-2">
          {ranks.map((r, i) => (
            <div key={r.id} className={`flex items-center gap-3 rounded-2xl p-3 ${i < 3 ? "glass-neon shadow-neon" : "glass"}`}>
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl brand-gradient text-primary-foreground font-black">
                {i === 0 ? <Crown className="h-5 w-5" /> : i === 1 ? <Medal className="h-5 w-5" /> : i === 2 ? <Medal className="h-5 w-5" /> : `#${i + 1}`}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{r.name}</div>
                <div className="text-[11px] text-muted-foreground">{r.orders} order{r.orders > 1 ? "s" : ""}</div>
              </div>
              <div className="text-right">
                <div className="font-display text-lg font-black text-brand-gradient">₹{r.amount.toLocaleString("en-IN")}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
