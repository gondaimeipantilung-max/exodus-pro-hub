import { useCallback, useRef, useSyncExternalStore } from "react";

// ---- Types ----
export type CategorySlug = "mlbb" | "bgmi" | "youtube" | "instagram";

export interface Product {
  id: string;
  categorySlug: CategorySlug;
  title: string;
  subtitle?: string;
  price: number; // INR
  processingTime: string;
  description?: string;
  image?: string; // dataURL or asset path
  hidden?: boolean;
  stock?: "in" | "out";
}

export interface Category {
  slug: CategorySlug;
  name: string;
  tagline: string;
  description: string;
  cover?: string;
  icon?: string;
  accent: string; // tailwind class fragment
}

export interface Order {
  id: string;
  userId?: string;
  productId: string;
  productTitle: string;
  category: CategorySlug;
  price: number;
  details: Record<string, string>;
  status: "Pending" | "Processing" | "Completed" | "Cancelled";
  createdAt: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  whatsapp?: string;
  createdAt: number;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  logo?: string;
  email: string;
  whatsapp: string;
  facebook: string;
  instagram: string;
  youtube: string;
  heroBanners: { id: string; image?: string; title: string; subtitle: string; cta: string }[];
  announcement: string;
  faqs: { q: string; a: string }[];
  reviews: { name: string; text: string; rating: number }[];
  paymentQR?: string;
  paymentUpiId?: string;
  paymentNote?: string;
}

interface AppState {
  products: Product[];
  categories: Category[];
  orders: Order[];
  users: User[];
  settings: SiteSettings;
  session: { type: "user" | "admin"; id?: string } | null;
}

// ---- Defaults ----
const DEFAULT_CATEGORIES: Category[] = [
  { slug: "mlbb", name: "Mobile Legends", tagline: "Diamonds & Passes", description: "Top-up Mobile Legends Bang Bang diamonds, weekly pass, twilight pass and event bundles. Auto top-up coming soon — currently manual processing within minutes.", accent: "from-sky-500 to-indigo-600" },
  { slug: "bgmi", name: "BGMI / PUBG", tagline: "UC via ID Recharge", description: "BGMI UC via ID recharge. Send your in-game ID and we deliver UC straight to your account. Processing time 1–10 minutes.", accent: "from-amber-500 to-orange-600" },
  { slug: "youtube", name: "YouTube Premium", tagline: "Via Invitation", description: "YouTube Premium Individual via family invitation. Ad-free videos, background play, offline downloads and YouTube Music Premium included.", accent: "from-red-500 to-rose-600" },
  { slug: "instagram", name: "Instagram Services", tagline: "Followers, Likes & More", description: "High quality Instagram growth — followers, likes, views, comments and more. Lifetime refill, very low drop. Only your IG profile link required.", accent: "from-pink-500 to-fuchsia-600" },
];

const DEFAULT_PRODUCTS: Product[] = [
  // MLBB
  { id: "mlbb-wp", categorySlug: "mlbb", title: "Weekly Pass", price: 130, processingTime: "5–30 minutes", description: "Weekly Diamond Pass for Mobile Legends." },
  { id: "mlbb-tp", categorySlug: "mlbb", title: "Twilight Pass", price: 720, processingTime: "5–30 minutes" },
  { id: "mlbb-86", categorySlug: "mlbb", title: "86 Diamonds", price: 80, processingTime: "5–30 minutes" },
  { id: "mlbb-172", categorySlug: "mlbb", title: "172 Diamonds", price: 155, processingTime: "5–30 minutes" },
  { id: "mlbb-257", categorySlug: "mlbb", title: "257 Diamonds", price: 230, processingTime: "5–30 minutes" },
  { id: "mlbb-344", categorySlug: "mlbb", title: "344 Diamonds", price: 305, processingTime: "5–30 minutes" },
  { id: "mlbb-429", categorySlug: "mlbb", title: "429 Diamonds", price: 380, processingTime: "5–30 minutes" },
  { id: "mlbb-514", categorySlug: "mlbb", title: "514 Diamonds", price: 455, processingTime: "5–30 minutes" },
  { id: "mlbb-706", categorySlug: "mlbb", title: "706 Diamonds", price: 620, processingTime: "5–30 minutes" },
  { id: "mlbb-2195", categorySlug: "mlbb", title: "2195 Diamonds", price: 1900, processingTime: "5–30 minutes" },

  // BGMI
  { id: "bgmi-13", categorySlug: "bgmi", title: "12 + 1 UC", price: 20, processingTime: "1–10 minutes" },
  { id: "bgmi-26", categorySlug: "bgmi", title: "24 + 2 UC", price: 40, processingTime: "1–10 minutes" },
  { id: "bgmi-66", categorySlug: "bgmi", title: "60 + 6 UC", price: 75, processingTime: "1–10 minutes" },
  { id: "bgmi-360", categorySlug: "bgmi", title: "300 + 60 UC", price: 380, processingTime: "1–10 minutes" },
  { id: "bgmi-720", categorySlug: "bgmi", title: "720 UC", price: 760, processingTime: "1–10 minutes" },
  { id: "bgmi-1950", categorySlug: "bgmi", title: "1950 UC", price: 1900, processingTime: "1–10 minutes" },
  { id: "bgmi-4050", categorySlug: "bgmi", title: "4050 UC", price: 3730, processingTime: "1–10 minutes" },
  { id: "bgmi-8400", categorySlug: "bgmi", title: "8400 UC", price: 7400, processingTime: "1–10 minutes" },

  // YouTube
  { id: "yt-premium", categorySlug: "youtube", title: "YouTube Premium Individual", subtitle: "Via Invitation", price: 40, processingTime: "10–60 minutes", description: "Includes ad-free videos, background play, offline downloads and YouTube Music Premium. Delivered via Google family invitation." },

  // Instagram
  { id: "ig-f100", categorySlug: "instagram", title: "100 Followers", price: 18, processingTime: "10–45 minutes", description: "Lifetime refill / Very low drop" },
  { id: "ig-f500", categorySlug: "instagram", title: "500 Followers", price: 70, processingTime: "10–45 minutes" },
  { id: "ig-f800", categorySlug: "instagram", title: "800 Followers", price: 105, processingTime: "10–45 minutes" },
  { id: "ig-f1000", categorySlug: "instagram", title: "1000 Followers", price: 145, processingTime: "10–45 minutes" },
  { id: "ig-l1k", categorySlug: "instagram", title: "1K Likes on Post", price: 27, processingTime: "10–45 minutes" },
  { id: "ig-v100k", categorySlug: "instagram", title: "100K Views (Reel / IGTV)", price: 27, processingTime: "10–45 minutes" },
  { id: "ig-v1m", categorySlug: "instagram", title: "1 Million Views (Reel / IGTV)", price: 280, processingTime: "10–45 minutes" },
  { id: "ig-lc1k", categorySlug: "instagram", title: "1K Likes on Comment ⚡ SuperFast", price: 200, processingTime: "10–45 minutes" },
];

const DEFAULT_SETTINGS: SiteSettings = {
  brandName: "EXODUS OFFICIAL STORE",
  tagline: "Premium Gaming Recharges & Digital Services",
  email: "support@exodusofficial.store",
  whatsapp: "+91 8974067194",
  facebook: "",
  instagram: "",
  youtube: "",
  announcement: "⚡ Flash Sale Live — Instant delivery on all BGMI & MLBB top-ups",
  heroBanners: [
    { id: "b1", title: "Top-Up Faster. Play Harder.", subtitle: "Instant MLBB diamonds, BGMI UC & more — trusted by thousands of players.", cta: "Browse Categories" },
    { id: "b2", title: "YouTube Premium ₹40", subtitle: "Ad-free videos, background play & offline downloads — via family invitation.", cta: "Get YouTube Premium" },
    { id: "b3", title: "Instagram Growth", subtitle: "Real followers, likes & views. Lifetime refill, very low drop.", cta: "Boost My Profile" },
  ],
  faqs: [
    { q: "How long does delivery take?", a: "Most orders are processed within 5–45 minutes. BGMI is usually completed within 10 minutes." },
    { q: "Do I need to share my password?", a: "Never. For Instagram you only share your profile link. For BGMI/MLBB only your in-game ID." },
    { q: "Are payments safe?", a: "Yes. All orders go through manual verification by our admin before processing." },
    { q: "Can I get a refund?", a: "If your order can't be completed, you'll get a full refund or credit to your wallet." },
  ],
  reviews: [
    { name: "Rohit S.", text: "Got my UC in 4 minutes. Best service in India 🔥", rating: 5 },
    { name: "Priya K.", text: "Instagram followers delivered super fast. No drop after a week!", rating: 5 },
    { name: "Arjun M.", text: "YT Premium invitation worked perfectly. Will buy again.", rating: 5 },
  ],
  paymentUpiId: "",
  paymentNote: "Scan the QR with GPay / PhonePe / any UPI app to pay. After paying, tap Done, then tap Go to send your order on WhatsApp.",
};

const STORAGE_KEY = "exodus_state_v1";

function loadState(): AppState {
  if (typeof window === "undefined") {
    return {
      products: DEFAULT_PRODUCTS,
      categories: DEFAULT_CATEGORIES,
      orders: [],
      users: [],
      settings: DEFAULT_SETTINGS,
      session: null,
    };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return {
        products: parsed.products?.length ? parsed.products : DEFAULT_PRODUCTS,
        categories: parsed.categories?.length ? parsed.categories : DEFAULT_CATEGORIES,
        orders: parsed.orders ?? [],
        users: parsed.users ?? [],
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        session: parsed.session ?? null,
      };
    }
  } catch {}
  return {
    products: DEFAULT_PRODUCTS,
    categories: DEFAULT_CATEGORIES,
    orders: [],
    users: [],
    settings: DEFAULT_SETTINGS,
    session: null,
  };
}

let state: AppState = loadState();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function setState(updater: (s: AppState) => AppState) {
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
}

export const store = {
  get: () => state,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },

  // categories
  updateCategory(slug: CategorySlug, patch: Partial<Category>) {
    setState((s) => ({ ...s, categories: s.categories.map((c) => (c.slug === slug ? { ...c, ...patch } : c)) }));
  },

  // products
  upsertProduct(p: Product) {
    setState((s) => {
      const idx = s.products.findIndex((x) => x.id === p.id);
      const products = idx >= 0 ? s.products.map((x, i) => (i === idx ? p : x)) : [...s.products, p];
      return { ...s, products };
    });
  },
  deleteProduct(id: string) {
    setState((s) => ({ ...s, products: s.products.filter((p) => p.id !== id) }));
  },

  // orders
  createOrder(o: Omit<Order, "id" | "createdAt" | "status">) {
    const order: Order = { ...o, id: `o_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, createdAt: Date.now(), status: "Pending" };
    setState((s) => ({ ...s, orders: [order, ...s.orders] }));
    return order;
  },
  updateOrderStatus(id: string, status: Order["status"]) {
    setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));
  },

  // settings
  updateSettings(patch: Partial<SiteSettings>) {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  },
  updateBanner(id: string, patch: Partial<SiteSettings["heroBanners"][number]>) {
    setState((s) => ({
      ...s,
      settings: { ...s.settings, heroBanners: s.settings.heroBanners.map((b) => (b.id === id ? { ...b, ...patch } : b)) },
    }));
  },

  // auth
  registerUser(data: { name: string; email: string; password: string; whatsapp?: string }) {
    if (state.users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      throw new Error("Email already registered");
    }
    const user: User = { id: `u_${Date.now()}`, ...data, createdAt: Date.now() };
    setState((s) => ({ ...s, users: [...s.users, user], session: { type: "user", id: user.id } }));
    return user;
  },
  loginUser(email: string, password: string) {
    const u = state.users.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
    if (!u) throw new Error("Invalid email or password");
    setState((s) => ({ ...s, session: { type: "user", id: u.id } }));
    return u;
  },
  loginAdmin(username: string, password: string) {
    if (username === "Agou" && password === "Qbbq6449") {
      setState((s) => ({ ...s, session: { type: "admin" } }));
      return true;
    }
    throw new Error("Invalid admin credentials");
  },
  logout() {
    setState((s) => ({ ...s, session: null }));
  },
};

export function useStore<T>(selector: (s: AppState) => T): T {
  const selectorRef = useRef(selector);
  selectorRef.current = selector;
  const lastStateRef = useRef<AppState | null>(null);
  const lastResultRef = useRef<T>(undefined as unknown as T);
  const getSnapshot = useCallback(() => {
    if (lastStateRef.current !== state) {
      lastStateRef.current = state;
      lastResultRef.current = selectorRef.current(state);
    }
    return lastResultRef.current;
  }, []);
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

export function formatINR(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}
