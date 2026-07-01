import { createFileRoute, Link } from "@tanstack/react-router";
import { useMyOrders, formatINR } from "@/lib/db";
import { useAuth } from "@/lib/auth-context";
import { PackageCheck, Clock } from "lucide-react";

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [{ title: "My Orders — EXODUS" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const { user, loading } = useAuth();
  const { data: orders = [], isLoading } = useMyOrders(user?.id ?? null);

  if (loading) return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;

  if (!user) {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <PackageCheck className="mx-auto h-10 w-10 text-orange" />
        <h1 className="mt-3 font-display text-xl font-black">Sign in to see your orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">Track status, view details and re-order faster.</p>
        <Link to="/auth" className="mt-4 inline-flex items-center rounded-xl brand-gradient px-4 py-2 text-sm font-semibold text-primary-foreground shadow-glow">
          Sign in / Create account
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <h1 className="font-display text-2xl font-black">My Orders</h1>
      {isLoading && <div className="text-sm text-muted-foreground">Loading orders…</div>}
      {!isLoading && orders.length === 0 && (
        <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">You haven't placed any orders yet.</div>
      )}
      <div className="grid gap-3">
        {orders.map((o) => (
          <div key={o.id} className="glass rounded-2xl p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-widest text-orange">{(o.category_slug ?? o.game ?? "").toUpperCase()}</div>
                <div className="truncate font-semibold">{o.product_name ?? o.product}</div>
                <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock className="h-3 w-3" /> {new Date(o.created_at).toLocaleString()}
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-lg font-black text-orange">{formatINR(o.amount ?? 0)}</div>
                <StatusBadge status={o.order_status ?? o.status} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = (status ?? "pending").toLowerCase();
  const map: Record<string, string> = {
    pending: "bg-yellow-500/15 text-yellow-400",
    processing: "bg-sky-500/15 text-sky-400",
    completed: "bg-emerald-500/15 text-emerald-400",
    cancelled: "bg-red-500/15 text-red-400",
  };
  return <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${map[s] ?? "bg-white/10"}`}>{s}</span>;
}
