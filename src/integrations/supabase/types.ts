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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      prewritten_reviews: {
        Row: {
          business_id: string
          body: string
          created_at: string
          id: string
          language: string
        }
        Insert: {
          business_id: string
          body: string
          created_at?: string
          id?: string
          language: string
        }
        Update: {
          business_id?: string
          body?: string
          created_at?: string
          id?: string
          language?: string
        }
        Relationships: []
      }
      business_permissions: {
        Row: {
          business_id: string
          can_edit_reviews: boolean
          can_edit_words: boolean
        }
        Insert: {
          business_id: string
          can_edit_reviews?: boolean
          can_edit_words?: boolean
        }
        Update: {
          business_id?: string
          can_edit_reviews?: boolean
          can_edit_words?: boolean
        }
        Relationships: []
      }
      businesses: {
        Row: {
          created_at: string
          google_maps_url: string | null
          google_review_url: string
          hidden_tag_ids: string[]
          id: string
          instagram_url: string | null
          is_active: boolean
          logo_url: string | null
          mobile_number: string | null
          name: string
          owner_id: string
          plan: string
          plan_expires_at: string
          review_mode: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          google_maps_url?: string | null
          google_review_url?: string
          hidden_tag_ids?: string[]
          id?: string
          instagram_url?: string | null
          is_active?: boolean
          logo_url?: string | null
          mobile_number?: string | null
          name: string
          owner_id: string
          plan?: string
          plan_expires_at?: string
          review_mode?: string
          slug: string
        }
        Update: {
          created_at?: string
          google_maps_url?: string | null
          google_review_url?: string
          hidden_tag_ids?: string[]
          id?: string
          instagram_url?: string | null
          is_active?: boolean
          logo_url?: string | null
          mobile_number?: string | null
          name?: string
          owner_id?: string
          plan?: string
          plan_expires_at?: string
          review_mode?: string
          slug?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          business_id: string
          created_at: string
          id: string
          language: string
          type: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          language?: string
          type: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          language?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      prewritten_reviews: {
        Row: {
          body: string
          business_id: string
          created_at: string
          id: string
          language: string
        }
        ComputedFields: never
        Insert: {
          body: string
          business_id: string
          created_at?: string
          id?: string
          language: string
        }
        Update: {
          body?: string
          business_id?: string
          created_at?: string
          id?: string
          language?: string
        }
        Relationships: [
          {
            foreignKeyName: "prewritten_reviews_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          business_id: string | null
          id: string
          label_en: string
          label_hi: string | null
          label_mr: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          id?: string
          label_en: string
          label_hi?: string | null
          label_mr?: string | null
          sort_order?: number
        }
        Update: {
          business_id?: string | null
          id?: string
          label_en?: string
          label_hi?: string | null
          label_mr?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "tags_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      admin_businesses: {
        Args: Record<PropertyKey, never>
        Returns: {
          clicks: number
          copies: number
          created_at: string
          google_review_url: string
          id: string
          is_active: boolean
          name: string
          owner_email: string
          owner_id: string
          scans: number
          slug: string
        }[]
      }
      admin_businesses_v2: {
        Args: Record<PropertyKey, never>
        Returns: {
          clicks: number
          copies: number
          created_at: string
          google_review_url: string
          id: string
          is_active: boolean
          name: string
          owner_email: string
          owner_id: string
          plan: string
          plan_expires_at: string
          scans: number
          slug: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      slug_available: {
        Args: { _exclude?: string; _slug: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "owner"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "owner"],
    },
  },
} as const
