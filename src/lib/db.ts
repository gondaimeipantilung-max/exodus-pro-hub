// Supabase-backed data layer + react-query hooks.
// Everything the admin edits (products, categories, settings, banners, media, coupons, faqs)
// is stored in Supabase so changes are permanent and shared across devices.
import { useQuery, useMutation, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

// ---------- Types ----------
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type SiteSettings = Database["public"]["Tables"]["site_settings"]["Row"];
export type HeroBanner = Database["public"]["Tables"]["hero_banners"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Coupon = Database["public"]["Tables"]["coupons"]["Row"];
export type Faq = Database["public"]["Tables"]["faqs"]["Row"];
export type Review = Database["public"]["Tables"]["reviews"]["Row"];
export type MediaAsset = Database["public"]["Tables"]["media_library"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];
export type Fulfillment = "automatic" | "manual";

// Fulfillment settings type
export interface FulfillmentSettings {
  id?: string;
  category_slug: string;
  product_id?: string;
  mode: "automatic" | "manual" | "disabled";
  provider: string;
  enabled: boolean;
  maintenance_mode: boolean;
  order_limit?: number;
  priority: "low" | "normal" | "high";
  estimated_delivery_hours?: number;
  custom_instructions?: string;
  created_at?: string;
  updated_at?: string;
}

// Manual order type
export interface ManualOrder {
  id?: string;
  order_id: string;
  category_slug: string;
  product_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  game_username?: string;
  game_server?: string;
  quantity: number;
  amount: number;
  status: "pending" | "in_progress" | "completed" | "failed";
  assigned_to?: string;
  notes?: string;
  proof_url?: string;
  proof_notes?: string;
  whatsapp_contacted?: boolean;
  whatsapp_contacted_at?: string;
  completion_date?: string;
  created_at?: string;
  updated_at?: string;
}

// API log type
export interface ApiLog {
  id?: string;
  order_id: string;
  category_slug: string;
  provider: string;
  method: string;
  endpoint: string;
  request_payload?: string;
  response_status?: number;
  response_payload?: string;
  error_message?: string;
  success: boolean;
  retry_count: number;
  created_at?: string;
}

export function formatINR(n: number | null | undefined) {
  return `₹${Number(n ?? 0).toLocaleString("en-IN")}`;
}

// ---------- Query keys ----------
export const qk = {
  settings: ["site_settings"] as const,
  categories: ["categories"] as const,
  products: ["products"] as const,
  banners: ["hero_banners"] as const,
  faqs: ["faqs"] as const,
  reviews: ["reviews"] as const,
  media: ["media_library"] as const,
  coupons: ["coupons"] as const,
  ordersAll: ["orders", "all"] as const,
  ordersMine: (uid: string | null) => ["orders", "mine", uid] as const,
  notifications: ["notifications"] as const,
  profiles: ["profiles"] as const,
  fulfillmentSettings: (categorySlug?: string, productId?: string) => ["fulfillment_settings", categorySlug, productId] as const,
  manualOrders: (filter?: string) => ["manual_orders", filter ?? "all"] as const,
  automaticOrders: (filter?: string) => ["automatic_orders", filter ?? "all"] as const,
  apiLogs: (orderId?: string) => ["api_logs", orderId ?? "all"] as const,
};

// ---------- Read hooks ----------
export function useSiteSettings(): UseQueryResult<SiteSettings> {
  return useQuery({
    queryKey: qk.settings,
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
      if (error) throw error;
      return (data ?? { id: 1 }) as SiteSettings;
    },
    staleTime: 30_000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: qk.categories,
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort");
      if (error) throw error;
      return data as Category[];
    },
    staleTime: 30_000,
  });
}

export function useCategory(slug: string | undefined) {
  return useQuery({
    queryKey: [...qk.categories, slug],
    enabled: !!slug,
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").eq("slug", slug!).maybeSingle();
      if (error) throw error;
      return data as Category | null;
    },
  });
}

export function useProducts(categorySlug?: string) {
  return useQuery({
    queryKey: [...qk.products, categorySlug ?? "all"],
    queryFn: async () => {
      let q = supabase.from("products").select("*").order("sort");
      if (categorySlug) q = q.eq("category_slug", categorySlug);
      const { data, error } = await q;
      if (error) throw error;
      return data as Product[];
    },
    staleTime: 15_000,
  });
}

export function useHeroBanners() {
  return useQuery({
    queryKey: qk.banners,
    queryFn: async () => {
      const { data, error } = await supabase.from("hero_banners").select("*").eq("active", true).order("sort");
      if (error) throw error;
      return data as HeroBanner[];
    },
    staleTime: 30_000,
  });
}

export function useFaqs() {
  return useQuery({
    queryKey: qk.faqs,
    queryFn: async () => {
      const { data, error } = await supabase.from("faqs").select("*").order("sort");
      if (error) throw error;
      return data as Faq[];
    },
  });
}

export function useReviews() {
  return useQuery({
    queryKey: qk.reviews,
    queryFn: async () => {
      const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Review[];
    },
  });
}

export function useMediaLibrary() {
  return useQuery({
    queryKey: qk.media,
    queryFn: async () => {
      const { data, error } = await supabase.from("media_library").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as MediaAsset[];
    },
  });
}

export function useCoupons() {
  return useQuery({
    queryKey: qk.coupons,
    queryFn: async () => {
      const { data, error } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Coupon[];
    },
  });
}

export function useAllOrders() {
  return useQuery({
    queryKey: qk.ordersAll,
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Order[];
    },
    staleTime: 5_000,
  });
}

export function useMyOrders(userId: string | null) {
  return useQuery({
    queryKey: qk.ordersMine(userId),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").eq("user_id", userId!).order("created_at", { ascending: false });
      if (error) throw error;
      return data as Order[];
    },
  });
}

export function useAllProfiles() {
  return useQuery({
    queryKey: qk.profiles,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Profile[];
    },
  });
}

export function useNotifications(userId: string | null | undefined) {
  return useQuery({
    queryKey: [...qk.notifications, userId ?? "anon"],
    queryFn: async () => {
      let q = supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(20);
      if (userId) q = q.or(`user_id.is.null,user_id.eq.${userId}`);
      else q = q.is("user_id", null);
      const { data, error } = await q;
      if (error) throw error;
      return data as Notification[];
    },
    staleTime: 20_000,
  });
}

// Fulfillment Settings queries
export function useFulfillmentSettings(categorySlug?: string, productId?: string) {
  return useQuery({
    queryKey: qk.fulfillmentSettings(categorySlug, productId),
    queryFn: async () => {
      let q = supabase.from("fulfillment_settings").select("*");
      if (categorySlug) q = q.eq("category_slug", categorySlug);
      if (productId) q = q.eq("product_id", productId);
      const { data, error } = await q;
      if (error) throw error;
      return data as FulfillmentSettings[];
    },
    staleTime: 10_000,
  });
}

export function useManualOrders(filter?: string) {
  return useQuery({
    queryKey: qk.manualOrders(filter),
    queryFn: async () => {
      let q = supabase.from("manual_orders").select("*").order("created_at", { ascending: false });
      if (filter && filter !== "all") q = q.eq("status", filter);
      const { data, error } = await q;
      if (error) throw error;
      return data as ManualOrder[];
    },
    staleTime: 5_000,
  });
}

export function useAutomaticOrders(filter?: string) {
  return useQuery({
    queryKey: qk.automaticOrders(filter),
    queryFn: async () => {
      let q = supabase.from("orders").select("*").eq("fulfillment_type", "automatic").order("created_at", { ascending: false });
      if (filter && filter !== "all") q = q.eq("status", filter);
      const { data, error } = await q;
      if (error) throw error;
      return data as Order[];
    },
    staleTime: 5_000,
  });
}

export function useApiLogs(orderId?: string) {
  return useQuery({
    queryKey: qk.apiLogs(orderId),
    queryFn: async () => {
      let q = supabase.from("api_logs").select("*").order("created_at", { ascending: false }).limit(50);
      if (orderId) q = q.eq("order_id", orderId);
      const { data, error } = await q;
      if (error) throw error;
      return data as ApiLog[];
    },
    staleTime: 5_000,
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase.from("notifications").update({ read: true }).eq("user_id", userId).eq("read", false);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.notifications }),
  });
}


// ---------- Mutations ----------
function invalidator(qc: ReturnType<typeof useQueryClient>, key: readonly unknown[]) {
  return () => qc.invalidateQueries({ queryKey: key });
}

export function useSaveSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Database["public"]["Tables"]["site_settings"]["Update"]) => {
      const { error } = await supabase.from("site_settings").update(patch).eq("id", 1);
      if (error) throw error;
    },
    onSuccess: invalidator(qc, qk.settings),
  });
}

export function useSaveCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: Database["public"]["Tables"]["categories"]["Update"] & { slug: string }) => {
      const { error } = await supabase.from("categories").update(row).eq("slug", row.slug);
      if (error) throw error;
    },
    onSuccess: invalidator(qc, qk.categories),
  });
}

export function useUpsertProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: Database["public"]["Tables"]["products"]["Insert"] & { id?: string }) => {
      if (row.id) {
        const { id, ...rest } = row;
        const { error } = await supabase.from("products").update(rest).eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("products").insert(row);
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.products }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.products }),
  });
}

export function useUpsertBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: Database["public"]["Tables"]["hero_banners"]["Insert"] & { id?: string }) => {
      if (row.id) {
        const { id, ...rest } = row;
        const { error } = await supabase.from("hero_banners").update(rest).eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("hero_banners").insert(row);
        if (error) throw error;
      }
    },
    onSuccess: invalidator(qc, qk.banners),
  });
}

export function useDeleteBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("hero_banners").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidator(qc, qk.banners),
  });
}

export function useUpdateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Database["public"]["Tables"]["orders"]["Update"] }) => {
      const { error } = await supabase.from("orders").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useDeleteOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("orders").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useUpsertFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: Database["public"]["Tables"]["faqs"]["Insert"] & { id?: string }) => {
      if (row.id) {
        const { id, ...rest } = row;
        const { error } = await supabase.from("faqs").update(rest).eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("faqs").insert(row);
        if (error) throw error;
      }
    },
    onSuccess: invalidator(qc, qk.faqs),
  });
}

export function useDeleteFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("faqs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidator(qc, qk.faqs),
  });
}

export function useUpsertCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: Database["public"]["Tables"]["coupons"]["Insert"] & { id?: string }) => {
      if (row.id) {
        const { id, ...rest } = row;
        const { error } = await supabase.from("coupons").update(rest).eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("coupons").insert(row);
        if (error) throw error;
      }
    },
    onSuccess: invalidator(qc, qk.coupons),
  });
}

export function useDeleteCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("coupons").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidator(qc, qk.coupons),
  });
}

// Fulfillment Settings mutations
export function useSaveFulfillmentSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (settings: FulfillmentSettings) => {
      if (settings.id) {
        const { id, ...rest } = settings;
        const { error } = await supabase.from("fulfillment_settings").update(rest).eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("fulfillment_settings").insert(settings);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.fulfillmentSettings() });
    },
  });
}

export function useUpdateManualOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<ManualOrder> }) => {
      const { error } = await supabase.from("manual_orders").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.manualOrders() });
    },
  });
}

export function useCreateManualOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (order: ManualOrder) => {
      const { data, error } = await supabase.from("manual_orders").insert(order).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.manualOrders() });
    },
  });
}

export function useLogApiCall() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (log: ApiLog) => {
      const { error } = await supabase.from("api_logs").insert(log);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.apiLogs() });
    },
  });
}

// ---------- Storage: upload to media bucket + record in media_library ----------
export async function uploadMedia(file: File, label?: string): Promise<string> {
  const ext = file.name.split(".").pop() ?? "bin";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error: upErr } = await supabase.storage.from("media").upload(path, file, { cacheControl: "3600", upsert: false });
  if (upErr) throw upErr;
  const { data: pub } = supabase.storage.from("media").getPublicUrl(path);
  const url = pub.publicUrl;
  const { data: userData } = await supabase.auth.getUser();
  await supabase.from("media_library").insert({
    url,
    label: label ?? file.name,
    mime: file.type,
    size_bytes: file.size,
    uploaded_by: userData.user?.id ?? null,
  });
  return url;
}
