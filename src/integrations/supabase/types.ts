export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          active: boolean
          cover_url: string | null
          description: string | null
          icon: string | null
          name: string
          slug: string
          sort: number
          tagline: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          cover_url?: string | null
          description?: string | null
          icon?: string | null
          name: string
          slug: string
          sort?: number
          tagline?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          cover_url?: string | null
          description?: string | null
          icon?: string | null
          name?: string
          slug?: string
          sort?: number
          tagline?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          active: boolean
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          id: string
          question: string
          sort: number
        }
        Insert: {
          answer: string
          id?: string
          question: string
          sort?: number
        }
        Update: {
          answer?: string
          id?: string
          question?: string
          sort?: number
        }
        Relationships: []
      }
      hero_banners: {
        Row: {
          active: boolean
          created_at: string
          cta_href: string | null
          cta_label: string | null
          id: string
          image_url: string | null
          sort: number
          subtitle: string | null
          title: string | null
        }
        Insert: {
          active?: boolean
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          id?: string
          image_url?: string | null
          sort?: number
          subtitle?: string | null
          title?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          id?: string
          image_url?: string | null
          sort?: number
          subtitle?: string | null
          title?: string | null
        }
        Relationships: []
      }
      media_library: {
        Row: {
          created_at: string
          id: string
          label: string | null
          mime: string | null
          size_bytes: number | null
          uploaded_by: string | null
          url: string
        }
        Insert: {
          created_at?: string
          id?: string
          label?: string | null
          mime?: string | null
          size_bytes?: number | null
          uploaded_by?: string | null
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string | null
          mime?: string | null
          size_bytes?: number | null
          uploaded_by?: string | null
          url?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          read: boolean
          title: string
          user_id: string | null
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          read?: boolean
          title: string
          user_id?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          read?: boolean
          title?: string
          user_id?: string | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount: number | null
          category_slug: string | null
          coupon_code: string | null
          created_at: string
          customer_name: string | null
          details: Json | null
          fulfillment: Database["public"]["Enums"]["fulfillment_type"]
          game: string | null
          game_uid: string | null
          id: string
          order_status: string
          payment_status: string
          phone_number: string | null
          product: string | null
          product_name: string | null
          quantity: number
          server_id: string | null
          status: string
          user_id: string | null
        }
        Insert: {
          amount?: number | null
          category_slug?: string | null
          coupon_code?: string | null
          created_at?: string
          customer_name?: string | null
          details?: Json | null
          fulfillment?: Database["public"]["Enums"]["fulfillment_type"]
          game?: string | null
          game_uid?: string | null
          id?: string
          order_status?: string
          payment_status?: string
          phone_number?: string | null
          product?: string | null
          product_name?: string | null
          quantity?: number
          server_id?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          amount?: number | null
          category_slug?: string | null
          coupon_code?: string | null
          created_at?: string
          customer_name?: string | null
          details?: Json | null
          fulfillment?: Database["public"]["Enums"]["fulfillment_type"]
          game?: string | null
          game_uid?: string | null
          id?: string
          order_status?: string
          payment_status?: string
          phone_number?: string | null
          product?: string | null
          product_name?: string | null
          quantity?: number
          server_id?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          category_slug: string
          created_at: string
          description: string | null
          featured: boolean
          fulfillment: Database["public"]["Enums"]["fulfillment_type"]
          hidden: boolean
          id: string
          image_url: string | null
          pack_group: string | null
          price: number
          processing_time: string | null
          sort: number
          stock_status: string
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category_slug: string
          created_at?: string
          description?: string | null
          featured?: boolean
          fulfillment?: Database["public"]["Enums"]["fulfillment_type"]
          hidden?: boolean
          id?: string
          image_url?: string | null
          pack_group?: string | null
          price?: number
          processing_time?: string | null
          sort?: number
          stock_status?: string
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category_slug?: string
          created_at?: string
          description?: string | null
          featured?: boolean
          fulfillment?: Database["public"]["Enums"]["fulfillment_type"]
          hidden?: boolean
          id?: string
          image_url?: string | null
          pack_group?: string | null
          price?: number
          processing_time?: string | null
          sort?: number
          stock_status?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_slug_fkey"
            columns: ["category_slug"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["slug"]
          },
        ]
      }
      profiles: {
        Row: {
          balance: number
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          balance?: number
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          balance?: number
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          created_at: string
          id: string
          name: string
          rating: number
          text: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          rating?: number
          text: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          rating?: number
          text?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          active_users_label: string | null
          announcement: string | null
          announcement_url: string | null
          brand_name: string
          email: string | null
          facebook: string | null
          id: number
          instagram: string | null
          logo_url: string | null
          maintenance_mode: boolean | null
          payment_note: string | null
          payment_qr_url: string | null
          payment_upi_id: string | null
          razorpay_enabled: boolean
          razorpay_key_id: string | null
          razorpay_key_secret: string | null
          razorpay_mode: string
          supplier_api_url: string | null
          supplier_enabled: boolean
          tagline: string | null
          theme_accent: string | null
          updated_at: string
          whatsapp: string | null
          youtube: string | null
        }
        Insert: {
          active_users_label?: string | null
          announcement?: string | null
          announcement_url?: string | null
          brand_name?: string
          email?: string | null
          facebook?: string | null
          id?: number
          instagram?: string | null
          logo_url?: string | null
          maintenance_mode?: boolean | null
          payment_note?: string | null
          payment_qr_url?: string | null
          payment_upi_id?: string | null
          razorpay_enabled?: boolean
          razorpay_key_id?: string | null
          razorpay_key_secret?: string | null
          razorpay_mode?: string
          supplier_api_url?: string | null
          supplier_enabled?: boolean
          tagline?: string | null
          theme_accent?: string | null
          updated_at?: string
          whatsapp?: string | null
          youtube?: string | null
        }
        Update: {
          active_users_label?: string | null
          announcement?: string | null
          announcement_url?: string | null
          brand_name?: string
          email?: string | null
          facebook?: string | null
          id?: number
          instagram?: string | null
          logo_url?: string | null
          maintenance_mode?: boolean | null
          payment_note?: string | null
          payment_qr_url?: string | null
          payment_upi_id?: string | null
          razorpay_enabled?: boolean
          razorpay_key_id?: string | null
          razorpay_key_secret?: string | null
          razorpay_mode?: string
          supplier_api_url?: string | null
          supplier_enabled?: boolean
          tagline?: string | null
          theme_accent?: string | null
          updated_at?: string
          whatsapp?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "customer"
      fulfillment_type: "automatic" | "manual"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "customer"],
      fulfillment_type: ["automatic", "manual"],
    },
  },
} as const
