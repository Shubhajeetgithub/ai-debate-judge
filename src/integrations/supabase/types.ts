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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      ai_judgments: {
        Row: {
          created_at: string
          debate_id: string
          id: string
          justification: string
          side_a_score: number
          side_b_score: number
          winner: Database["public"]["Enums"]["participant_side"] | null
        }
        Insert: {
          created_at?: string
          debate_id: string
          id?: string
          justification: string
          side_a_score: number
          side_b_score: number
          winner?: Database["public"]["Enums"]["participant_side"] | null
        }
        Update: {
          created_at?: string
          debate_id?: string
          id?: string
          justification?: string
          side_a_score?: number
          side_b_score?: number
          winner?: Database["public"]["Enums"]["participant_side"] | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_judgments_debate_id_fkey"
            columns: ["debate_id"]
            isOneToOne: true
            referencedRelation: "debates"
            referencedColumns: ["id"]
          },
        ]
      }
      arguments: {
        Row: {
          content: string
          created_at: string
          debate_id: string
          id: string
          round_number: number
          side: Database["public"]["Enums"]["participant_side"]
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          debate_id: string
          id?: string
          round_number: number
          side: Database["public"]["Enums"]["participant_side"]
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          debate_id?: string
          id?: string
          round_number?: number
          side?: Database["public"]["Enums"]["participant_side"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "arguments_debate_id_fkey"
            columns: ["debate_id"]
            isOneToOne: false
            referencedRelation: "debates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "arguments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      debate_participants: {
        Row: {
          debate_id: string
          id: string
          joined_at: string
          side: Database["public"]["Enums"]["participant_side"]
          user_id: string
        }
        Insert: {
          debate_id: string
          id?: string
          joined_at?: string
          side: Database["public"]["Enums"]["participant_side"]
          user_id: string
        }
        Update: {
          debate_id?: string
          id?: string
          joined_at?: string
          side?: Database["public"]["Enums"]["participant_side"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "debate_participants_debate_id_fkey"
            columns: ["debate_id"]
            isOneToOne: false
            referencedRelation: "debates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debate_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      debates: {
        Row: {
          argument_limit: number | null
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          format: Database["public"]["Enums"]["debate_format"]
          id: string
          limitation: Database["public"]["Enums"]["debate_limitation"]
          started_at: string | null
          status: Database["public"]["Enums"]["debate_status"]
          time_limit_minutes: number | null
          topic: string
        }
        Insert: {
          argument_limit?: number | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          format?: Database["public"]["Enums"]["debate_format"]
          id?: string
          limitation?: Database["public"]["Enums"]["debate_limitation"]
          started_at?: string | null
          status?: Database["public"]["Enums"]["debate_status"]
          time_limit_minutes?: number | null
          topic: string
        }
        Update: {
          argument_limit?: number | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          format?: Database["public"]["Enums"]["debate_format"]
          id?: string
          limitation?: Database["public"]["Enums"]["debate_limitation"]
          started_at?: string | null
          status?: Database["public"]["Enums"]["debate_status"]
          time_limit_minutes?: number | null
          topic?: string
        }
        Relationships: [
          {
            foreignKeyName: "debates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          updated_at: string
          username: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id: string
          updated_at?: string
          username: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      debate_format: "one_on_one" | "team"
      debate_limitation: "time_limited" | "argument_limited"
      debate_status: "waiting" | "active" | "completed"
      participant_side: "side_a" | "side_b" | "observer"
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
      debate_format: ["one_on_one", "team"],
      debate_limitation: ["time_limited", "argument_limited"],
      debate_status: ["waiting", "active", "completed"],
      participant_side: ["side_a", "side_b", "observer"],
    },
  },
} as const
