import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { store, useStore, formatINR, type Product } from "@/lib/store";
import { CheckCircle2 } from "lucide-react";

function buildWhatsAppUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function OrderForm({ product, open, onClose }: { product: Product | null; open: boolean; onClose: () => void }) {
  const session = useStore((s) => s.session);
  const settings = useStore((s) => s.settings);
  const [submitted, setSubmitted] = useState<{ id: string; waUrl: string } | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  if (!product) return null;

  const fieldsByCat: Record<string, { name: string; label: string; placeholder?: string; type?: string }[]> = {
    mlbb: [
      { name: "playerId", label: "Player ID" },
      { name: "serverId", label: "Server ID" },
      { name: "whatsapp", label: "WhatsApp Number" },
      { name: "notes", label: "Notes (optional)" },
    ],
    bgmi: [
      { name: "playerId", label: "BGMI Player ID" },
      { name: "whatsapp", label: "WhatsApp Number" },
      { name: "notes", label: "Notes (optional)" },
    ],
    youtube: [
      { name: "email", label: "Enter Your Email For Invitation", type: "email" },
      { name: "whatsapp", label: "Enter WhatsApp Number" },
      { name: "notes", label: "Notes (optional)" },
    ],
    instagram: [
      { name: "igLink", label: "Enter Your IG Profile Link", placeholder: "https://instagram.com/yourhandle" },
      { name: "whatsapp", label: "WhatsApp Number" },
      { name: "notes", label: "Notes (optional)" },
    ],
  };
  const fields = fieldsByCat[product.categorySlug] ?? [];

  const submit = () => {
    const missing = fields.find((f) => !f.name.includes("notes") && !form[f.name]?.trim());
    if (missing) { toast.error(`Please enter ${missing.label}`); return; }
    const order = store.createOrder({
      userId: session?.type === "user" ? session.id : undefined,
      productId: product.id,
      productTitle: product.title,
      category: product.categorySlug,
      price: product.price,
      details: form,
    });
    const lines = [
      `*New Order — ${settings.brandName}*`,
      `Order ID: ${order.id.slice(-8)}`,
      `Category: ${product.categorySlug.toUpperCase()}`,
      `Product: ${product.title}`,
      `Price: ₹${product.price}`,
      `Processing: ${product.processingTime}`,
      `Status: Pending`,
      ``,
      `*Customer Details:*`,
      ...fields.map((f) => `${f.label}: ${form[f.name] || "-"}`),
    ];
    const waUrl = buildWhatsAppUrl(settings.whatsapp, lines.join("\n"));
    window.open(waUrl, "_blank", "noopener");
    setSubmitted({ id: order.id, waUrl });
  };

  const close = () => { setSubmitted(null); setForm({}); onClose(); };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="glass-strong max-w-md border-white/10">
        {submitted ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-orange" />
            <div className="mt-3 font-display text-xl font-bold">Order Placed</div>
            <div className="mt-1 text-sm text-muted-foreground">Order ID: <span className="font-mono text-orange">{submitted.id.slice(-8)}</span></div>
            <p className="mx-auto mt-3 max-w-xs text-xs text-muted-foreground">
              Your order is now <b className="text-foreground">Pending</b>. WhatsApp opened with your order details for manual processing. If it didn't open, tap the button below.
            </p>
            <a href={submitted.waUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center justify-center rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-white shadow-glow">
              Send on WhatsApp
            </a>
            <Button onClick={close} variant="outline" className="mt-2 ml-2">Done</Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-display">Confirm Order</DialogTitle>
            </DialogHeader>
            <div className="rounded-xl bg-surface p-3">
              <div className="flex items-center justify-between">
                <div className="font-semibold">{product.title}</div>
                <div className="rounded-md bg-orange/15 px-2 py-0.5 text-sm font-bold text-orange">{formatINR(product.price)}</div>
              </div>
              <div className="mt-1 text-xs text-muted-foreground">Processing: {product.processingTime}</div>
            </div>
            <div className="space-y-3">
              {fields.map((f) => (
                <div key={f.name}>
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">{f.label}</Label>
                  {f.name === "notes" ? (
                    <Textarea
                      value={form[f.name] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      placeholder="Anything we should know?"
                      className="mt-1 bg-surface"
                    />
                  ) : (
                    <Input
                      type={f.type ?? "text"}
                      value={form[f.name] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      placeholder={f.placeholder ?? f.label}
                      className="mt-1 bg-surface"
                    />
                  )}
                </div>
              ))}
            </div>
            <Button onClick={submit} className="brand-gradient text-primary-foreground shadow-glow">
              Place Order — {formatINR(product.price)}
            </Button>
            <p className="text-center text-[10px] text-muted-foreground">
              Manual processing. We never ask for your password.
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
