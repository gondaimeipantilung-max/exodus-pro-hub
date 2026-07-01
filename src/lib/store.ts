// Shim kept for backward-compat with a few older imports.
// All state now lives in Supabase — see src/lib/db.ts.
export { formatINR } from "@/lib/db";

// Tailwind gradient fragment used by legacy tiles.
export function catAccent(slug: string | null | undefined): string {
  switch (slug) {
    case "mlbb": return "from-sky-500 to-indigo-600";
    case "bgmi": return "from-amber-500 to-orange-600";
    case "youtube": return "from-red-500 to-rose-600";
    case "instagram": return "from-pink-500 to-fuchsia-600";
    default: return "from-orange to-primary";
  }
}
