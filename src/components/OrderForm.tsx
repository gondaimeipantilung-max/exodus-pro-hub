import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { store, useStore, formatINR, type Product } from "@/lib/store";
import { CheckCircle2, QrCode, ImageOff, Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

function buildWhatsAppUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

type Step = "form" | "pay" | "go";

export function OrderForm({ product, open, onClose }: { product: Product | null; open: boolean; onClose: () => void }) {
  const session = useStore((s) => s.session);
  const settings = useStore((s) => s.settings);
  const [step, setStep] = useState<Step>("form");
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

  const proceedToPayment = () => {
    const missing = fields.find((f) => !f.name.includes("notes") && !form[f.name]?.trim());
    if (missing) { toast.error(`Please enter ${missing.label}`); return; }
    setStep("pay");
  };

  const confirmPaid = async () => {
    const order = store.createOrder({
      userId: session?.type === "user" ? session.id : undefined,
      productId: product.id,
      productTitle: product.title,
      category: product.categorySlug,
      price: product.price,
      details: form,
    });

    // Insert into Supabase "orders" table
    const customerName =
      form.customerName || form.name ||
      (session?.type === "user" ? session.id : "Guest");
    try {
      const { error } = await supabase.from("orders").insert({
        customer_name: customerName,
        phone_number: form.whatsapp || null,
        product_name: product.title,
        quantity: 1,
        status: "pending",
        game: product.categorySlug,
        game_uid: form.playerId || form.email || form.igLink || null,
        server_id: form.serverId || null,
        product: product.title,
        amount: product.price,
        payment_status: "paid_unverified",
        order_status: "pending",
        details: { ...form, whatsapp: form.whatsapp, notes: form.notes, processingTime: product.processingTime },
      });
      if (error) {
        console.error("Supabase order insert failed:", error);
        toast.error(`Order saved locally, DB error: ${error.message}`);
      } else {
        toast.success("Order saved to database");
      }
    } catch (e: any) {
      console.error("Supabase order insert error:", e);
      toast.error(`DB error: ${e?.message ?? "unknown"}`);
    }


    const lines = [
      `*New Paid Order — ${settings.brandName}*`,
      `Order ID: ${order.id.slice(-8)}`,
      `Category: ${product.categorySlug.toUpperCase()}`,
      `Product: ${product.title}`,
      `Amount Paid: ₹${product.price}`,
      `Payment: UPI / GPay (QR)`,
      `Processing: ${product.processingTime}`,
      `Status: Pending verification`,
      ``,
      `*Customer Details:*`,
      ...fields.map((f) => `${f.label}: ${form[f.name] || "-"}`),
      ``,
      `Please verify the payment and process this order. Thank you!`,
    ];
    const waUrl = buildWhatsAppUrl(settings.whatsapp, lines.join("\n"));
    setSubmitted({ id: order.id, waUrl });
    setStep("go");
  };

  const close = () => { setSubmitted(null); setForm({}); setStep("form"); onClose(); };

  const copyUpi = () => {
    if (!settings.paymentUpiId) return;
    navigator.clipboard?.writeText(settings.paymentUpiId);
    toast.success("UPI ID copied");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="glass-strong max-w-md border-white/10">
        {step === "form" && (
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
            <Button onClick={proceedToPayment} className="brand-gradient text-primary-foreground shadow-glow">
              Proceed to Payment — {formatINR(product.price)}
            </Button>
            <p className="text-center text-[10px] text-muted-foreground">
              We never ask for your password.
            </p>
          </>
        )}

        {step === "pay" && (
          <>
            <DialogHeader>
              <DialogTitle className="font-display flex items-center gap-2"><QrCode className="h-5 w-5 text-orange" /> Pay with UPI / GPay</DialogTitle>
            </DialogHeader>
            <div className="rounded-xl bg-surface p-3 text-center">
              <div className="text-xs uppercase text-muted-foreground">Amount</div>
              <div className="font-display text-3xl font-black text-orange">{formatINR(product.price)}</div>
            </div>

            <div className="mx-auto w-full max-w-[260px] rounded-2xl bg-white p-3">
              {settings.paymentQR ? (
                <img src={settings.paymentQR} alt="Payment QR" className="aspect-square w-full rounded-lg object-contain" />
              ) : (
                <div className="grid aspect-square w-full place-items-center rounded-lg bg-zinc-100 text-center text-xs text-zinc-500">
                  <div className="px-4">
                    <ImageOff className="mx-auto mb-2 h-6 w-6" />
                    QR not uploaded yet.<br />Admin can add it in Settings.
                  </div>
                </div>
              )}
            </div>

            {settings.paymentUpiId && (
              <button onClick={copyUpi} className="mx-auto flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-xs">
                <span className="font-mono text-orange">{settings.paymentUpiId}</span>
                <Copy className="h-3 w-3 text-muted-foreground" />
              </button>
            )}

            {settings.paymentNote && (
              <p className="rounded-lg bg-surface/60 p-3 text-center text-xs text-muted-foreground">{settings.paymentNote}</p>
            )}

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setStep("form")}>Back</Button>
              <Button onClick={confirmPaid} className="flex-1 brand-gradient text-primary-foreground shadow-glow">
                <CheckCircle2 className="mr-1 h-4 w-4" /> Done — I've Paid
              </Button>
            </div>
          </>
        )}

        {step === "go" && submitted && (
          <div className="py-4 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
            <div className="mt-3 font-display text-xl font-bold">Payment Recorded</div>
            <div className="mt-1 text-xs text-muted-foreground">Order ID: <span className="font-mono text-orange">{submitted.id.slice(-8)}</span></div>
            <p className="mx-auto mt-3 max-w-xs text-xs text-muted-foreground">
              Tap <b className="text-foreground">Go</b> to send your order details to our admin on WhatsApp for verification & processing.
            </p>
            <a
              href={submitted.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setTimeout(close, 500)}
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-base font-bold text-white shadow-glow hover:bg-emerald-600"
            >
              GO → Send on WhatsApp
            </a>
            <Button onClick={close} variant="outline" className="mt-2 w-full">Close</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
