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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: number
          metadata: NonNullable<Json>
          organization_id: string
          resource_id: string | null
          resource_type: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: never
          metadata?: NonNullable<Json>
          organization_id: string
          resource_id?: string | null
          resource_type: string
          workspace_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: never
          metadata?: NonNullable<Json>
          organization_id?: string
          resource_id?: string | null
          resource_type?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_workspace_id_organization_id_fkey"
            columns: ["workspace_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      contact_discoveries: {
        Row: {
          contact_id: string
          discovered_at: string
          id: string
          source_id: string
          source_url: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          discovered_at?: string
          id?: string
          source_id: string
          source_url: string
          workspace_id: string
        }
        Update: {
          contact_id?: string
          discovered_at?: string
          id?: string
          source_id?: string
          source_url?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_discoveries_contact_id_workspace_id_fkey"
            columns: ["contact_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id", "workspace_id"]
          },
          {
            foreignKeyName: "contact_discoveries_source_id_workspace_id_fkey"
            columns: ["source_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "contact_sources"
            referencedColumns: ["id", "workspace_id"]
          },
          {
            foreignKeyName: "contact_discoveries_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_sources: {
        Row: {
          access_status: Database["public"]["Enums"]["source_access_status"]
          automated_access: boolean
          business_contact_collection: boolean
          created_at: string
          created_by: string | null
          id: string
          name: string
          permission_evidence: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          updated_at: string
          url: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          access_status?: Database["public"]["Enums"]["source_access_status"]
          automated_access?: boolean
          business_contact_collection?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          permission_evidence?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          url: string
          workspace_id: string
        }
        Update: {
          access_status?: Database["public"]["Enums"]["source_access_status"]
          automated_access?: boolean
          business_contact_collection?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          permission_evidence?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          url?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_sources_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_sources_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_sources_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_suppressions: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          normalized_value: string
          reason: string
          type: Database["public"]["Enums"]["contact_type"]
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          normalized_value: string
          reason: string
          type: Database["public"]["Enums"]["contact_type"]
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          normalized_value?: string
          reason?: string
          type?: Database["public"]["Enums"]["contact_type"]
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_suppressions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_suppressions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          created_at: string
          discovered_at: string
          id: string
          last_seen_at: string
          normalized_value: string
          outreach_status: Database["public"]["Enums"]["contact_outreach_status"]
          type: Database["public"]["Enums"]["contact_type"]
          updated_at: string
          value: string
          verification_status: Database["public"]["Enums"]["contact_verification_status"]
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discovered_at?: string
          id?: string
          last_seen_at?: string
          normalized_value: string
          outreach_status?: Database["public"]["Enums"]["contact_outreach_status"]
          type: Database["public"]["Enums"]["contact_type"]
          updated_at?: string
          value: string
          verification_status?: Database["public"]["Enums"]["contact_verification_status"]
          workspace_id: string
        }
        Update: {
          created_at?: string
          discovered_at?: string
          id?: string
          last_seen_at?: string
          normalized_value?: string
          outreach_status?: Database["public"]["Enums"]["contact_outreach_status"]
          type?: Database["public"]["Enums"]["contact_type"]
          updated_at?: string
          value?: string
          verification_status?: Database["public"]["Enums"]["contact_verification_status"]
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      dataset_records: {
        Row: {
          collected_at: string
          created_at: string
          data: NonNullable<Json>
          dataset_id: string
          external_id: string | null
          fingerprint: string
          id: string
          source_url: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          collected_at?: string
          created_at?: string
          data: NonNullable<Json>
          dataset_id: string
          external_id?: string | null
          fingerprint: string
          id?: string
          source_url?: string | null
          workspace_id: string
        }
        Update: {
          collected_at?: string
          created_at?: string
          data?: NonNullable<Json>
          dataset_id?: string
          external_id?: string | null
          fingerprint?: string
          id?: string
          source_url?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dataset_records_dataset_id_workspace_id_fkey"
            columns: ["dataset_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "datasets"
            referencedColumns: ["id", "workspace_id"]
          },
        ]
      }
      datasets: {
        Row: {
          created_at: string
          description: string | null
          id: string
          job_id: string | null
          name: string
          schema_definition: NonNullable<Json>
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          job_id?: string | null
          name: string
          schema_definition?: NonNullable<Json>
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          job_id?: string | null
          name?: string
          schema_definition?: NonNullable<Json>
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "datasets_job_id_workspace_id_fkey"
            columns: ["job_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "extraction_jobs"
            referencedColumns: ["id", "workspace_id"]
          },
          {
            foreignKeyName: "datasets_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      extraction_job_attempts: {
        Row: {
          attempt_number: number
          completed_at: string | null
          created_at: string
          error_message: string | null
          id: string
          job_id: string
          started_at: string | null
          status: Database["public"]["Enums"]["job_status"]
          worker_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_number: number
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          job_id: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["job_status"]
          worker_id?: string | null
          workspace_id: string
        }
        Update: {
          attempt_number?: number
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          job_id?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["job_status"]
          worker_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "extraction_job_attempts_job_id_workspace_id_fkey"
            columns: ["job_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "extraction_jobs"
            referencedColumns: ["id", "workspace_id"]
          },
        ]
      }
      extraction_job_logs: {
        Row: {
          created_at: string
          id: number
          job_id: string
          level: Database["public"]["Enums"]["log_level"]
          message: string
          metadata: NonNullable<Json>
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          job_id: string
          level?: Database["public"]["Enums"]["log_level"]
          message: string
          metadata?: NonNullable<Json>
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: never
          job_id?: string
          level?: Database["public"]["Enums"]["log_level"]
          message?: string
          metadata?: NonNullable<Json>
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "extraction_job_logs_job_id_workspace_id_fkey"
            columns: ["job_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "extraction_jobs"
            referencedColumns: ["id", "workspace_id"]
          },
        ]
      }
      extraction_jobs: {
        Row: {
          attempt_count: number
          completed_at: string | null
          created_at: string
          created_by: string | null
          error_message: string | null
          id: string
          max_attempts: number
          name: string
          parameters: NonNullable<Json>
          priority: number
          progress: number
          records_collected: number
          records_failed: number
          records_processed: number
          scheduled_at: string | null
          scraper_id: string
          started_at: string | null
          status: Database["public"]["Enums"]["job_status"]
          updated_at: string
          workflow_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          id?: string
          max_attempts?: number
          name: string
          parameters?: NonNullable<Json>
          priority?: number
          progress?: number
          records_collected?: number
          records_failed?: number
          records_processed?: number
          scheduled_at?: string | null
          scraper_id: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["job_status"]
          updated_at?: string
          workflow_id?: string | null
          workspace_id: string
        }
        Update: {
          attempt_count?: number
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          id?: string
          max_attempts?: number
          name?: string
          parameters?: NonNullable<Json>
          priority?: number
          progress?: number
          records_collected?: number
          records_failed?: number
          records_processed?: number
          scheduled_at?: string | null
          scraper_id?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["job_status"]
          updated_at?: string
          workflow_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "extraction_jobs_scraper_id_workspace_id_fkey"
            columns: ["scraper_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "scraper_configs"
            referencedColumns: ["id", "workspace_id"]
          },
          {
            foreignKeyName: "extraction_jobs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_members: {
        Row: {
          created_at: string
          organization_id: string
          role: Database["public"]["Enums"]["organization_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          organization_id: string
          role?: Database["public"]["Enums"]["organization_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["organization_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      permissions: {
        Row: {
          description: string
          key: string
        }
        ComputedFields: never
        Insert: {
          description: string
          key: string
        }
        Update: {
          description?: string
          key?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      scraper_configs: {
        Row: {
          configuration: NonNullable<Json>
          connector_id: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          status: Database["public"]["Enums"]["connector_status"]
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          configuration?: NonNullable<Json>
          connector_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          status?: Database["public"]["Enums"]["connector_status"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          configuration?: NonNullable<Json>
          connector_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          status?: Database["public"]["Enums"]["connector_status"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scraper_configs_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "source_connectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scraper_configs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      source_connectors: {
        Row: {
          access_method: string
          capabilities: NonNullable<Json>
          created_at: string
          description: string | null
          enabled: boolean
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          access_method: string
          capabilities?: NonNullable<Json>
          created_at?: string
          description?: string | null
          enabled?: boolean
          id: string
          name: string
        }
        Update: {
          access_method?: string
          capabilities?: NonNullable<Json>
          created_at?: string
          description?: string | null
          enabled?: boolean
          id?: string
          name?: string
        }
        Relationships: []
      }
      workspace_member_permissions: {
        Row: {
          granted: boolean
          permission_key: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          granted?: boolean
          permission_key: string
          user_id: string
          workspace_id: string
        }
        Update: {
          granted?: boolean
          permission_key?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_member_permissions_permission_key_fkey"
            columns: ["permission_key"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "workspace_member_permissions_workspace_id_user_id_fkey"
            columns: ["workspace_id", "user_id"]
            isOneToOne: false
            referencedRelation: "workspace_members"
            referencedColumns: ["workspace_id", "user_id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          created_at: string
          organization_id: string
          role: Database["public"]["Enums"]["workspace_role"]
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          organization_id: string
          role?: Database["public"]["Enums"]["workspace_role"]
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_organization_id_user_id_fkey"
            columns: ["organization_id", "user_id"]
            isOneToOne: false
            referencedRelation: "organization_members"
            referencedColumns: ["organization_id", "user_id"]
          },
          {
            foreignKeyName: "workspace_members_workspace_id_organization_id_fkey"
            columns: ["workspace_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      workspaces: {
        Row: {
          app_store_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          google_play_url: string | null
          id: string
          name: string
          organization_id: string
          settings: NonNullable<Json>
          slug: string
          status: Database["public"]["Enums"]["workspace_status"]
          timezone: string
          type: Database["public"]["Enums"]["workspace_type"]
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          app_store_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          google_play_url?: string | null
          id?: string
          name: string
          organization_id: string
          settings?: NonNullable<Json>
          slug: string
          status?: Database["public"]["Enums"]["workspace_status"]
          timezone?: string
          type?: Database["public"]["Enums"]["workspace_type"]
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          app_store_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          google_play_url?: string | null
          id?: string
          name?: string
          organization_id?: string
          settings?: NonNullable<Json>
          slug?: string
          status?: Database["public"]["Enums"]["workspace_status"]
          timezone?: string
          type?: Database["public"]["Enums"]["workspace_type"]
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workspaces_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      connector_status: "not_configured" | "active" | "disabled" | "error"
      contact_outreach_status: "pending_review" | "eligible" | "suppressed"
      contact_type: "email" | "phone"
      contact_verification_status:
        | "unverified"
        | "format_valid"
        | "verified"
        | "invalid"
      job_status:
        | "queued"
        | "running"
        | "paused"
        | "completed"
        | "failed"
        | "cancelled"
      log_level: "debug" | "info" | "warning" | "error"
      organization_role: "owner" | "admin" | "member"
      source_access_status: "pending" | "permitted" | "restricted" | "revoked"
      workspace_role: "admin" | "editor" | "viewer"
      workspace_status: "active" | "paused" | "archived"
      workspace_type:
        | "application"
        | "saas"
        | "website"
        | "brand"
        | "business"
        | "other"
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
      connector_status: ["not_configured", "active", "disabled", "error"],
      contact_outreach_status: ["pending_review", "eligible", "suppressed"],
      contact_type: ["email", "phone"],
      contact_verification_status: [
        "unverified",
        "format_valid",
        "verified",
        "invalid",
      ],
      job_status: [
        "queued",
        "running",
        "paused",
        "completed",
        "failed",
        "cancelled",
      ],
      log_level: ["debug", "info", "warning", "error"],
      organization_role: ["owner", "admin", "member"],
      source_access_status: ["pending", "permitted", "restricted", "revoked"],
      workspace_role: ["admin", "editor", "viewer"],
      workspace_status: ["active", "paused", "archived"],
      workspace_type: [
        "application",
        "saas",
        "website",
        "brand",
        "business",
        "other",
      ],
    },
  },
} as const
