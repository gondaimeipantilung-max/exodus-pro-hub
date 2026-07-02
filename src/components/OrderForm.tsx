// Customer 3-step checkout dialog:
// 1) Form (fields depend on category)
// 2) UPI/QR payment
// 3) Insert into Supabase orders + open WhatsApp
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { CheckCircle2, QrCode, ImageOff, Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatINR, useSiteSettings, type Product } from "@/lib/db";
import { useAuth } from "@/lib/auth-context";

function buildWhatsAppUrl(phone: string, message: string) {
  const digits = (phone || "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

type Step = "form" | "pay" | "go";
type Field = { name: string; label: string; placeholder?: string; type?: string };

const FIELDS: Record<string, Field[]> = {
  mlbb: [
    { name: "customerName", label: "Your Name" },
    { name: "playerId", label: "Player ID" },
    { name: "serverId", label: "Server ID" },
    { name: "whatsapp", label: "WhatsApp Number" },
    { name: "notes", label: "Notes (optional)" },
  ],
  bgmi: [
    { name: "customerName", label: "Your Name" },
    { name: "playerId", label: "BGMI Player ID" },
    { name: "whatsapp", label: "WhatsApp Number" },
    { name: "notes", label: "Notes (optional)" },
  ],
  youtube: [
    { name: "customerName", label: "Your Name" },
    { name: "email", label: "Email For Invitation", type: "email" },
    { name: "whatsapp", label: "WhatsApp Number" },
    { name: "notes", label: "Notes (optional)" },
  ],
  instagram: [
    { name: "customerName", label: "Your Name" },
    { name: "igLink", label: "Instagram Profile Link", placeholder: "https://instagram.com/yourhandle" },
    { name: "whatsapp", label: "WhatsApp Number" },
    { name: "notes", label: "Notes (optional)" },
  ],
  accounts: [
    { name: "customerName", label: "Your Name" },
    { name: "whatsapp", label: "WhatsApp Number" },
    { name: "email", label: "Email (for transfer)", type: "email" },
    { name: "notes", label: "Anything specific?" },
  ],
};

export function OrderForm({ product, open, onClose }: { product: Product | null; open: boolean; onClose: () => void }) {
  const { data: settings } = useSiteSettings();
  const { user } = useAuth();
  const [step, setStep] = useState<Step>("form");
  const [submitted, setSubmitted] = useState<{ id: string; waUrl: string } | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (!product) return null;

  const fields = FIELDS[product.category_slug] ?? FIELDS.bgmi;

  const proceedToPayment = () => {
    const missing = fields.find((f) => !f.name.includes("notes") && !form[f.name]?.trim());
    if (missing) { toast.error(`Please enter ${missing.label}`); return; }
    setStep("pay");
  };

  const confirmPaid = async () => {
    setBusy(true);
    try {
      const insertRow = {
        user_id: user?.id ?? null,
        customer_name: form.customerName || user?.email || "Guest",
        phone_number: form.whatsapp || null,
        product_name: product.title,
        product: product.title,
        quantity: 1,
        status: "pending",
        order_status: "pending",
        payment_status: "paid_unverified",
        game: product.category_slug,
        category_slug: product.category_slug,
        game_uid: form.playerId || form.email || form.igLink || null,
        server_id: form.serverId || null,
        amount: product.price,
        fulfillment: product.fulfillment,
        details: { ...form, processingTime: product.processing_time ?? "" },
      };
      const { data, error } = await supabase.from("orders").insert(insertRow).select("id").single();
      if (error) throw error;
      const orderId = data.id as string;

      const brand = settings?.brand_name ?? "EXODUS OFFICIAL STORE";
      const lines = [
        `*New Paid Order — ${brand}*`,
        `Order ID: ${orderId.slice(0, 8)}`,
        `Category: ${product.category_slug.toUpperCase()}`,
        `Product: ${product.title}`,
        `Amount Paid: ${formatINR(product.price)}`,
        `Payment: UPI / GPay (QR)`,
        `Processing: ${product.processing_time ?? "—"}`,
        `Status: Pending verification`,
        ``,
        `*Customer Details:*`,
        ...fields.map((f) => `${f.label}: ${form[f.name] || "-"}`),
        ``,
        `Please verify the payment and process this order. Thank you!`,
      ];
      const waUrl = buildWhatsAppUrl(settings?.whatsapp ?? "", lines.join("\n"));
      setSubmitted({ id: orderId, waUrl });
      setStep("go");
      toast.success("Order recorded");
    } catch (e) {
      console.error("Order insert failed:", e);
      const msg = e instanceof Error ? e.message : "Unknown error";
      toast.error(`Could not save order: ${msg}`);
    } finally {
      setBusy(false);
    }
  };

  const close = () => { setSubmitted(null); setForm({}); setStep("form"); onClose(); };

  const copyUpi = () => {
    if (!settings?.payment_upi_id) return;
    navigator.clipboard?.writeText(settings.payment_upi_id);
    toast.success("UPI ID copied");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="glass-strong max-w-md border-white/10">
        {step === "form" && (
          <>
            <DialogHeader>
              <DialogTitle className="font-display">Enter Account Details</DialogTitle>
            </DialogHeader>
            <div className="rounded-xl bg-surface p-3">
              <div className="flex items-center justify-between">
                <div className="font-semibold">{product.title}</div>
                <div className="rounded-md bg-orange/15 px-2 py-0.5 text-sm font-bold text-orange">{formatINR(product.price)}</div>
              </div>
              {product.processing_time && (
                <div className="mt-1 text-xs text-muted-foreground">Processing: {product.processing_time}</div>
              )}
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
              <DialogTitle className="font-display flex items-center gap-2">
                <QrCode className="h-5 w-5 text-orange" /> Pay with UPI / GPay
              </DialogTitle>
            </DialogHeader>
            <div className="rounded-xl bg-surface p-3 text-center">
              <div className="text-xs uppercase text-muted-foreground">Amount</div>
              <div className="font-display text-3xl font-black text-orange">{formatINR(product.price)}</div>
            </div>

            <div className="mx-auto w-full max-w-[260px] rounded-2xl bg-white p-3">
              {settings?.payment_qr_url ? (
                <img src={settings.payment_qr_url} alt="Payment QR" className="aspect-square w-full rounded-lg object-contain" />
              ) : (
                <div className="grid aspect-square w-full place-items-center rounded-lg bg-zinc-100 text-center text-xs text-zinc-500">
                  <div className="px-4">
                    <ImageOff className="mx-auto mb-2 h-6 w-6" />
                    QR not uploaded yet.<br />Admin can add it in Settings.
                  </div>
                </div>
              )}
            </div>

            {settings?.payment_upi_id && (
              <button onClick={copyUpi} className="mx-auto flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-xs">
                <span className="font-mono text-orange">{settings.payment_upi_id}</span>
                <Copy className="h-3 w-3 text-muted-foreground" />
              </button>
            )}

            {settings?.payment_note && (
              <p className="rounded-lg bg-surface/60 p-3 text-center text-xs text-muted-foreground">{settings.payment_note}</p>
            )}

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setStep("form")} disabled={busy}>Back</Button>
              <Button onClick={confirmPaid} disabled={busy} className="flex-1 brand-gradient text-primary-foreground shadow-glow">
                <CheckCircle2 className="mr-1 h-4 w-4" /> {busy ? "Saving…" : "Done — I've Paid"}
              </Button>
            </div>
          </>
        )}

        {step === "go" && submitted && (
          <div className="py-4 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
            <div className="mt-3 font-display text-xl font-bold">Payment Recorded</div>
            <div className="mt-1 text-xs text-muted-foreground">
              Order ID: <span className="font-mono text-orange">{submitted.id.slice(0, 8)}</span>
            </div>
            <p className="mx-auto mt-3 max-w-xs text-xs text-muted-foreground">
              Tap <b className="text-foreground">Go</b> to send your order to our admin on WhatsApp for verification & processing.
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
