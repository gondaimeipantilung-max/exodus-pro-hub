import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore, formatINR } from "@/lib/store";
import { Package, Clock } from "lucide-react";

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [{ title: "My Orders — Exodus" }] }),
  component: OrdersPage,
});

const statusColor = {
  Pending: "bg-yellow-500/15 text-yellow-300",
  Processing: "bg-sky-500/15 text-sky-300",
  Completed: "bg-emerald-500/15 text-emerald-300",
  Cancelled: "bg-red-500/15 text-red-300",
} as const;

function OrdersPage() {
  const session = useStore((s) => s.session);
  const orders = useStore((s) => {
    if (s.session?.type === "user") return s.orders.filter((o) => o.userId === s.session!.id);
    return [];
  });

  if (session?.type !== "user") {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <Package className="mx-auto h-10 w-10 text-orange" />
        <h2 className="mt-3 font-display text-xl font-bold">Sign in to view your orders</h2>
        <p className="mt-1 text-sm text-muted-foreground">Create a free account to track every order and re-order in one click.</p>
        <Link to="/account" className="mt-4 inline-flex rounded-xl brand-gradient px-5 py-2 text-sm font-semibold text-primary-foreground shadow-glow">
          Go to Account
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <h1 className="font-display text-2xl font-black">My Orders</h1>
      {orders.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">
          No orders yet. Pick a category to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="glass rounded-2xl p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate font-semibold">{o.productTitle}</div>
                  <div className="text-[11px] text-muted-foreground">#{o.id.slice(-8)} • {new Date(o.createdAt).toLocaleString()}</div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${statusColor[o.status]}`}>{o.status}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-muted-foreground"><Clock className="h-3 w-3" /> {o.category.toUpperCase()}</span>
                <span className="font-display font-black text-orange">{formatINR(o.price)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
