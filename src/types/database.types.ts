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
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: number
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          table_name: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: never
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: never
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      balance_certificates: {
        Row: {
          case_id: string
          certificate_document_id: string | null
          certified_amount: number | null
          created_at: string
          debt_id: string
          expiry_date: string | null
          financial_entity_id: string | null
          id: string
          issue_date: string | null
          observations: string | null
          responsible_id: string | null
          status: Database["public"]["Enums"]["certificate_status"]
          updated_at: string
        }
        Insert: {
          case_id: string
          certificate_document_id?: string | null
          certified_amount?: number | null
          created_at?: string
          debt_id: string
          expiry_date?: string | null
          financial_entity_id?: string | null
          id?: string
          issue_date?: string | null
          observations?: string | null
          responsible_id?: string | null
          status?: Database["public"]["Enums"]["certificate_status"]
          updated_at?: string
        }
        Update: {
          case_id?: string
          certificate_document_id?: string | null
          certified_amount?: number | null
          created_at?: string
          debt_id?: string
          expiry_date?: string | null
          financial_entity_id?: string | null
          id?: string
          issue_date?: string | null
          observations?: string | null
          responsible_id?: string | null
          status?: Database["public"]["Enums"]["certificate_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "balance_certificates_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balance_certificates_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "balance_certificates_certificate_document_id_fkey"
            columns: ["certificate_document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balance_certificates_debt_id_fkey"
            columns: ["debt_id"]
            isOneToOne: false
            referencedRelation: "debts_to_purchase"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balance_certificates_financial_entity_id_fkey"
            columns: ["financial_entity_id"]
            isOneToOne: false
            referencedRelation: "financial_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balance_certificates_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          arrival_channel: string | null
          assigned_to: string | null
          created_at: string
          created_by: string | null
          current_deductions: number | null
          document_number: string
          document_type: string
          email: string | null
          employer_id: string | null
          employment_type: string | null
          external_ref: string | null
          full_name: string
          id: string
          income: number | null
          lead_source: string | null
          notes: string | null
          phone: string | null
          status: string
          updated_at: string
        }
        Insert: {
          arrival_channel?: string | null
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          current_deductions?: number | null
          document_number: string
          document_type?: string
          email?: string | null
          employer_id?: string | null
          employment_type?: string | null
          external_ref?: string | null
          full_name: string
          id?: string
          income?: number | null
          lead_source?: string | null
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          arrival_channel?: string | null
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          current_deductions?: number | null
          document_number?: string
          document_type?: string
          email?: string | null
          employer_id?: string | null
          employment_type?: string | null
          external_ref?: string | null
          full_name?: string
          id?: string
          income?: number | null
          lead_source?: string | null
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clients_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clients_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "employers"
            referencedColumns: ["id"]
          },
        ]
      }
      communications: {
        Row: {
          case_id: string | null
          client_id: string | null
          created_at: string
          direction: string | null
          external_id: string | null
          id: string
          next_action: string | null
          next_action_date: string | null
          occurred_at: string
          raw: Json | null
          responsible_id: string | null
          summary: string
          type: Database["public"]["Enums"]["communication_type"]
        }
        Insert: {
          case_id?: string | null
          client_id?: string | null
          created_at?: string
          direction?: string | null
          external_id?: string | null
          id?: string
          next_action?: string | null
          next_action_date?: string | null
          occurred_at?: string
          raw?: Json | null
          responsible_id?: string | null
          summary: string
          type?: Database["public"]["Enums"]["communication_type"]
        }
        Update: {
          case_id?: string | null
          client_id?: string | null
          created_at?: string
          direction?: string | null
          external_id?: string | null
          id?: string
          next_action?: string | null
          next_action_date?: string | null
          occurred_at?: string
          raw?: Json | null
          responsible_id?: string | null
          summary?: string
          type?: Database["public"]["Enums"]["communication_type"]
        }
        Relationships: [
          {
            foreignKeyName: "communications_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communications_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "communications_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communications_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_cases: {
        Row: {
          assigned_advisor: string | null
          assigned_analyst: string | null
          client_id: string
          code: string
          created_at: string
          created_by: string | null
          id: string
          purpose: string | null
          recommended_entity_id: string | null
          rejection_reason: string | null
          requested_amount: number | null
          status: Database["public"]["Enums"]["case_status"]
          updated_at: string
        }
        Insert: {
          assigned_advisor?: string | null
          assigned_analyst?: string | null
          client_id: string
          code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          purpose?: string | null
          recommended_entity_id?: string | null
          rejection_reason?: string | null
          requested_amount?: number | null
          status?: Database["public"]["Enums"]["case_status"]
          updated_at?: string
        }
        Update: {
          assigned_advisor?: string | null
          assigned_analyst?: string | null
          client_id?: string
          code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          purpose?: string | null
          recommended_entity_id?: string | null
          rejection_reason?: string | null
          requested_amount?: number | null
          status?: Database["public"]["Enums"]["case_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_cases_assigned_advisor_fkey"
            columns: ["assigned_advisor"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_cases_assigned_analyst_fkey"
            columns: ["assigned_analyst"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_cases_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_cases_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_cases_recommended_entity_id_fkey"
            columns: ["recommended_entity_id"]
            isOneToOne: false
            referencedRelation: "financial_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      debts_to_purchase: {
        Row: {
          case_id: string
          certified_balance: number | null
          created_at: string
          current_entity_id: string | null
          current_entity_name: string | null
          id: string
          obligation_number: string | null
          observations: string | null
          payment_status: Database["public"]["Enums"]["debt_payment_status"]
          responsible_id: string | null
          updated_at: string
        }
        Insert: {
          case_id: string
          certified_balance?: number | null
          created_at?: string
          current_entity_id?: string | null
          current_entity_name?: string | null
          id?: string
          obligation_number?: string | null
          observations?: string | null
          payment_status?: Database["public"]["Enums"]["debt_payment_status"]
          responsible_id?: string | null
          updated_at?: string
        }
        Update: {
          case_id?: string
          certified_balance?: number | null
          created_at?: string
          current_entity_id?: string | null
          current_entity_name?: string | null
          id?: string
          obligation_number?: string | null
          observations?: string | null
          payment_status?: Database["public"]["Enums"]["debt_payment_status"]
          responsible_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "debts_to_purchase_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debts_to_purchase_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "debts_to_purchase_current_entity_id_fkey"
            columns: ["current_entity_id"]
            isOneToOne: false
            referencedRelation: "financial_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debts_to_purchase_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      disbursements: {
        Row: {
          case_id: string
          created_at: string
          disbursement_date: string | null
          id: string
          method: string | null
          observations: string | null
          reference: string | null
          remnant_amount: number | null
          responsible_id: string | null
          status: Database["public"]["Enums"]["disbursement_status"]
          support_document_id: string | null
          updated_at: string
        }
        Insert: {
          case_id: string
          created_at?: string
          disbursement_date?: string | null
          id?: string
          method?: string | null
          observations?: string | null
          reference?: string | null
          remnant_amount?: number | null
          responsible_id?: string | null
          status?: Database["public"]["Enums"]["disbursement_status"]
          support_document_id?: string | null
          updated_at?: string
        }
        Update: {
          case_id?: string
          created_at?: string
          disbursement_date?: string | null
          id?: string
          method?: string | null
          observations?: string | null
          reference?: string | null
          remnant_amount?: number | null
          responsible_id?: string | null
          status?: Database["public"]["Enums"]["disbursement_status"]
          support_document_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disbursements_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disbursements_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "disbursements_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disbursements_support_document_id_fkey"
            columns: ["support_document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          case_id: string | null
          category: Database["public"]["Enums"]["document_category"]
          client_id: string | null
          created_at: string
          expiry_date: string | null
          file_name: string | null
          id: string
          mime_type: string | null
          observation: string | null
          size_bytes: number | null
          status: Database["public"]["Enums"]["document_status"]
          storage_path: string | null
          title: string | null
          updated_at: string
          uploaded_at: string | null
          uploaded_by: string | null
        }
        Insert: {
          case_id?: string | null
          category?: Database["public"]["Enums"]["document_category"]
          client_id?: string | null
          created_at?: string
          expiry_date?: string | null
          file_name?: string | null
          id?: string
          mime_type?: string | null
          observation?: string | null
          size_bytes?: number | null
          status?: Database["public"]["Enums"]["document_status"]
          storage_path?: string | null
          title?: string | null
          updated_at?: string
          uploaded_at?: string | null
          uploaded_by?: string | null
        }
        Update: {
          case_id?: string | null
          category?: Database["public"]["Enums"]["document_category"]
          client_id?: string | null
          created_at?: string
          expiry_date?: string | null
          file_name?: string | null
          id?: string
          mime_type?: string | null
          observation?: string | null
          size_bytes?: number | null
          status?: Database["public"]["Enums"]["document_status"]
          storage_path?: string | null
          title?: string | null
          updated_at?: string
          uploaded_at?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "documents_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employers: {
        Row: {
          active: boolean
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          id: string
          name: string
          nit: string | null
          notes: string | null
          payment_day: number | null
          type: string | null
        }
        Insert: {
          active?: boolean
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          name: string
          nit?: string | null
          notes?: string | null
          payment_day?: number | null
          type?: string | null
        }
        Update: {
          active?: boolean
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          name?: string
          nit?: string | null
          notes?: string | null
          payment_day?: number | null
          type?: string | null
        }
        Relationships: []
      }
      financial_entities: {
        Row: {
          active: boolean
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          id: string
          name: string
          nit: string | null
          notes: string | null
          platform_name: string | null
        }
        Insert: {
          active?: boolean
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          name: string
          nit?: string | null
          notes?: string | null
          platform_name?: string | null
        }
        Update: {
          active?: boolean
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          name?: string
          nit?: string | null
          notes?: string | null
          platform_name?: string | null
        }
        Relationships: []
      }
      follow_ups: {
        Row: {
          case_id: string | null
          client_id: string | null
          condition_description: string | null
          created_at: string
          created_by: string | null
          id: string
          reason: Database["public"]["Enums"]["followup_reason"]
          responsible_id: string | null
          scheduled_date: string | null
          status: Database["public"]["Enums"]["followup_status"]
          updated_at: string
        }
        Insert: {
          case_id?: string | null
          client_id?: string | null
          condition_description?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          reason?: Database["public"]["Enums"]["followup_reason"]
          responsible_id?: string | null
          scheduled_date?: string | null
          status?: Database["public"]["Enums"]["followup_status"]
          updated_at?: string
        }
        Update: {
          case_id?: string | null
          client_id?: string | null
          condition_description?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          reason?: Database["public"]["Enums"]["followup_reason"]
          responsible_id?: string | null
          scheduled_date?: string | null
          status?: Database["public"]["Enums"]["followup_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "follow_ups_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follow_ups_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "follow_ups_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follow_ups_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follow_ups_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      libranzas: {
        Row: {
          case_id: string
          created_at: string
          cupo_requested: boolean
          cupo_value: number | null
          employer_id: string | null
          id: string
          observations: string | null
          platform: string | null
          sent_date: string | null
          status: Database["public"]["Enums"]["libranza_status"]
          support_document_id: string | null
          type: Database["public"]["Enums"]["libranza_type"]
          updated_at: string
          visacion_date: string | null
        }
        Insert: {
          case_id: string
          created_at?: string
          cupo_requested?: boolean
          cupo_value?: number | null
          employer_id?: string | null
          id?: string
          observations?: string | null
          platform?: string | null
          sent_date?: string | null
          status?: Database["public"]["Enums"]["libranza_status"]
          support_document_id?: string | null
          type?: Database["public"]["Enums"]["libranza_type"]
          updated_at?: string
          visacion_date?: string | null
        }
        Update: {
          case_id?: string
          created_at?: string
          cupo_requested?: boolean
          cupo_value?: number | null
          employer_id?: string | null
          id?: string
          observations?: string | null
          platform?: string | null
          sent_date?: string | null
          status?: Database["public"]["Enums"]["libranza_status"]
          support_document_id?: string | null
          type?: Database["public"]["Enums"]["libranza_type"]
          updated_at?: string
          visacion_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "libranzas_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "libranzas_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "libranzas_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "employers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "libranzas_support_document_id_fkey"
            columns: ["support_document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          entity_id: string
          entity_type: string
          id: string
        }
        Insert: {
          body: string
          created_at?: string
          created_by?: string | null
          entity_id: string
          entity_type: string
          id?: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          entity_id?: string
          entity_type?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          read: boolean
          recipient_id: string
          related_entity_id: string | null
          related_entity_type: string | null
          title: string
          type: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          read?: boolean
          recipient_id: string
          related_entity_id?: string | null
          related_entity_type?: string | null
          title: string
          type?: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          read?: boolean
          recipient_id?: string
          related_entity_id?: string | null
          related_entity_type?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      offers: {
        Row: {
          approved_amount: number | null
          cartera_purchase_value: number | null
          case_id: string
          created_at: string
          created_by: string | null
          deductions: number | null
          estimated_remnant: number | null
          financial_entity_id: string | null
          id: string
          monthly_payment: number | null
          monthly_rate: number | null
          observations: string | null
          requested_amount: number | null
          status: Database["public"]["Enums"]["offer_status"]
          term_months: number | null
          updated_at: string
        }
        Insert: {
          approved_amount?: number | null
          cartera_purchase_value?: number | null
          case_id: string
          created_at?: string
          created_by?: string | null
          deductions?: number | null
          estimated_remnant?: number | null
          financial_entity_id?: string | null
          id?: string
          monthly_payment?: number | null
          monthly_rate?: number | null
          observations?: string | null
          requested_amount?: number | null
          status?: Database["public"]["Enums"]["offer_status"]
          term_months?: number | null
          updated_at?: string
        }
        Update: {
          approved_amount?: number | null
          cartera_purchase_value?: number | null
          case_id?: string
          created_at?: string
          created_by?: string | null
          deductions?: number | null
          estimated_remnant?: number | null
          financial_entity_id?: string | null
          id?: string
          monthly_payment?: number | null
          monthly_rate?: number | null
          observations?: string | null
          requested_amount?: number | null
          status?: Database["public"]["Enums"]["offer_status"]
          term_months?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "offers_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offers_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "offers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offers_financial_entity_id_fkey"
            columns: ["financial_entity_id"]
            isOneToOne: false
            referencedRelation: "financial_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number | null
          case_id: string
          created_at: string
          debt_id: string | null
          id: string
          method: string | null
          observations: string | null
          payment_date: string | null
          reference: string | null
          responsible_id: string | null
          status: Database["public"]["Enums"]["payment_status"]
          support_document_id: string | null
          updated_at: string
        }
        Insert: {
          amount?: number | null
          case_id: string
          created_at?: string
          debt_id?: string | null
          id?: string
          method?: string | null
          observations?: string | null
          payment_date?: string | null
          reference?: string | null
          responsible_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          support_document_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number | null
          case_id?: string
          created_at?: string
          debt_id?: string | null
          id?: string
          method?: string | null
          observations?: string | null
          payment_date?: string | null
          reference?: string | null
          responsible_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          support_document_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "payments_debt_id_fkey"
            columns: ["debt_id"]
            isOneToOne: false
            referencedRelation: "debts_to_purchase"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_support_document_id_fkey"
            columns: ["support_document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      paz_y_salvos: {
        Row: {
          case_id: string
          created_at: string
          debt_id: string | null
          document_id: string | null
          financial_entity_id: string | null
          id: string
          observations: string | null
          received_date: string | null
          request_date: string | null
          responsible_id: string | null
          status: Database["public"]["Enums"]["paz_status"]
          updated_at: string
        }
        Insert: {
          case_id: string
          created_at?: string
          debt_id?: string | null
          document_id?: string | null
          financial_entity_id?: string | null
          id?: string
          observations?: string | null
          received_date?: string | null
          request_date?: string | null
          responsible_id?: string | null
          status?: Database["public"]["Enums"]["paz_status"]
          updated_at?: string
        }
        Update: {
          case_id?: string
          created_at?: string
          debt_id?: string | null
          document_id?: string | null
          financial_entity_id?: string | null
          id?: string
          observations?: string | null
          received_date?: string | null
          request_date?: string | null
          responsible_id?: string | null
          status?: Database["public"]["Enums"]["paz_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "paz_y_salvos_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paz_y_salvos_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "paz_y_salvos_debt_id_fkey"
            columns: ["debt_id"]
            isOneToOne: false
            referencedRelation: "debts_to_purchase"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paz_y_salvos_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paz_y_salvos_financial_entity_id_fkey"
            columns: ["financial_entity_id"]
            isOneToOne: false
            referencedRelation: "financial_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paz_y_salvos_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pre_analyses: {
        Row: {
          analyst_id: string | null
          capacity_pct: number
          case_id: string
          created_at: string
          debt_capacity: number | null
          embargo_details: string | null
          has_embargo: boolean
          id: string
          income: number | null
          mora_type: string | null
          observations: string | null
          other_obligations: Json
          payroll_deductions: number | null
          possibility: string | null
          preliminary_risk: string | null
          recommendation: string | null
          updated_at: string
        }
        Insert: {
          analyst_id?: string | null
          capacity_pct?: number
          case_id: string
          created_at?: string
          debt_capacity?: number | null
          embargo_details?: string | null
          has_embargo?: boolean
          id?: string
          income?: number | null
          mora_type?: string | null
          observations?: string | null
          other_obligations?: Json
          payroll_deductions?: number | null
          possibility?: string | null
          preliminary_risk?: string | null
          recommendation?: string | null
          updated_at?: string
        }
        Update: {
          analyst_id?: string | null
          capacity_pct?: number
          case_id?: string
          created_at?: string
          debt_capacity?: number | null
          embargo_details?: string | null
          has_embargo?: boolean
          id?: string
          income?: number | null
          mora_type?: string | null
          observations?: string | null
          other_obligations?: Json
          payroll_deductions?: number | null
          possibility?: string | null
          preliminary_risk?: string | null
          recommendation?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pre_analyses_analyst_id_fkey"
            columns: ["analyst_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pre_analyses_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pre_analyses_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          created_at: string
          email: string | null
          full_name: string
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          email?: string | null
          full_name?: string
          id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      risk_profiles: {
        Row: {
          case_id: string
          consulted_at: string | null
          created_at: string
          external_ref: string | null
          financial_entity_id: string | null
          id: string
          observations: string | null
          raw_payload: Json | null
          responsible_id: string | null
          restrictions: string | null
          result: string | null
          risk_category: string | null
          score: string | null
          source: string
          support_document_id: string | null
        }
        Insert: {
          case_id: string
          consulted_at?: string | null
          created_at?: string
          external_ref?: string | null
          financial_entity_id?: string | null
          id?: string
          observations?: string | null
          raw_payload?: Json | null
          responsible_id?: string | null
          restrictions?: string | null
          result?: string | null
          risk_category?: string | null
          score?: string | null
          source?: string
          support_document_id?: string | null
        }
        Update: {
          case_id?: string
          consulted_at?: string | null
          created_at?: string
          external_ref?: string | null
          financial_entity_id?: string | null
          id?: string
          observations?: string | null
          raw_payload?: Json | null
          responsible_id?: string | null
          restrictions?: string | null
          result?: string | null
          risk_category?: string | null
          score?: string | null
          source?: string
          support_document_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "risk_profiles_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "risk_profiles_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "risk_profiles_financial_entity_id_fkey"
            columns: ["financial_entity_id"]
            isOneToOne: false
            referencedRelation: "financial_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "risk_profiles_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "risk_profiles_support_document_id_fkey"
            columns: ["support_document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          description: string | null
          key: Database["public"]["Enums"]["user_role"]
          name: string
        }
        Insert: {
          description?: string | null
          key: Database["public"]["Enums"]["user_role"]
          name: string
        }
        Update: {
          description?: string | null
          key?: Database["public"]["Enums"]["user_role"]
          name?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assigned_to: string | null
          case_id: string | null
          client_id: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          is_auto: boolean
          priority: Database["public"]["Enums"]["task_priority"]
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          case_id?: string | null
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          is_auto?: boolean
          priority?: Database["public"]["Enums"]["task_priority"]
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          case_id?: string | null
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          is_auto?: boolean
          priority?: Database["public"]["Enums"]["task_priority"]
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "tasks_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_cases_by_advisor: {
        Row: {
          advisor_id: string | null
          advisor_name: string | null
          total: number | null
        }
        Relationships: [
          {
            foreignKeyName: "credit_cases_assigned_advisor_fkey"
            columns: ["advisor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      v_cases_by_analyst: {
        Row: {
          analyst_id: string | null
          analyst_name: string | null
          total: number | null
        }
        Relationships: [
          {
            foreignKeyName: "credit_cases_assigned_analyst_fkey"
            columns: ["analyst_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      v_cases_by_status: {
        Row: {
          status: Database["public"]["Enums"]["case_status"] | null
          total: number | null
        }
        Relationships: []
      }
      v_cycle_time: {
        Row: {
          age_days: number | null
          case_id: string | null
          code: string | null
          days_to_disbursement: number | null
          disbursement_date: string | null
          status: Database["public"]["Enums"]["case_status"] | null
        }
        Relationships: []
      }
      v_disbursements_monthly: {
        Row: {
          month: string | null
          total: number | null
          total_remnant: number | null
        }
        Relationships: []
      }
      v_overdue_tasks: {
        Row: {
          assigned_to: string | null
          assignee_name: string | null
          case_code: string | null
          case_id: string | null
          due_date: string | null
          id: string | null
          priority: Database["public"]["Enums"]["task_priority"] | null
          status: Database["public"]["Enums"]["task_status"] | null
          title: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
        ]
      }
      v_pending_certificates: {
        Row: {
          case_code: string | null
          case_id: string | null
          certified_amount: number | null
          client_name: string | null
          debt_id: string | null
          expiry_date: string | null
          id: string | null
          status: Database["public"]["Enums"]["certificate_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "balance_certificates_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balance_certificates_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "balance_certificates_debt_id_fkey"
            columns: ["debt_id"]
            isOneToOne: false
            referencedRelation: "debts_to_purchase"
            referencedColumns: ["id"]
          },
        ]
      }
      v_pending_paz: {
        Row: {
          case_code: string | null
          case_id: string | null
          client_name: string | null
          id: string | null
          received_date: string | null
          request_date: string | null
          status: Database["public"]["Enums"]["paz_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "paz_y_salvos_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "credit_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paz_y_salvos_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "v_cycle_time"
            referencedColumns: ["case_id"]
          },
        ]
      }
      v_rejection_reasons: {
        Row: {
          reason: string | null
          total: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      auth_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      can_edit_case: { Args: { p_case: string }; Returns: boolean }
      can_edit_client: { Args: { p_client: string }; Returns: boolean }
      can_read_case: { Args: { p_case: string }; Returns: boolean }
      can_read_client: { Args: { p_client: string }; Returns: boolean }
      is_admin: { Args: never; Returns: boolean }
      is_staff: { Args: never; Returns: boolean }
      is_viewer: { Args: never; Returns: boolean }
      notify_role: {
        Args: {
          p_body: string
          p_eid: string
          p_etype: string
          p_role: Database["public"]["Enums"]["user_role"]
          p_title: string
        }
        Returns: undefined
      }
    }
    Enums: {
      case_status:
        | "nuevo_contacto"
        | "informacion_incompleta"
        | "documentos_pendientes"
        | "preanalisis_en_curso"
        | "pendiente_perfilamiento"
        | "perfilamiento_realizado"
        | "oferta_enviada"
        | "oferta_aceptada"
        | "certificados_pendientes"
        | "certificados_cargados"
        | "pago_cartera_tramite"
        | "paz_salvos_pendientes"
        | "libranza_tramite"
        | "pendiente_visacion"
        | "desembolso_realizado"
        | "no_viable"
        | "seguimiento_futuro"
        | "cerrado"
      certificate_status: "pendiente" | "vigente" | "vencido" | "cargado"
      communication_type: "llamada" | "correo" | "whatsapp" | "nota_interna"
      debt_payment_status: "pendiente" | "en_tramite" | "pagado"
      disbursement_status: "pendiente" | "en_proceso" | "realizado"
      document_category:
        | "identidad"
        | "desprendibles_nomina"
        | "certificado_saldo"
        | "soporte_pago"
        | "paz_y_salvo"
        | "soporte_perfilamiento"
        | "soporte_desembolso"
        | "otro"
      document_status: "pendiente" | "recibido" | "rechazado" | "vencido"
      followup_reason:
        | "bajada_tasas"
        | "aumento_nomina"
        | "fin_embargo"
        | "otro"
      followup_status: "pendiente" | "reprogramado" | "completado" | "cancelado"
      libranza_status:
        | "pendiente"
        | "en_tramite"
        | "enviada"
        | "visada"
        | "rechazada"
      libranza_type: "digital" | "manual"
      offer_status: "borrador" | "enviada" | "aceptada" | "rechazada"
      payment_status: "pendiente" | "pagado" | "parcial"
      paz_status: "pendiente" | "solicitado" | "recibido"
      task_priority: "baja" | "media" | "alta"
      task_status: "abierta" | "en_progreso" | "completada" | "cancelada"
      user_role: "admin" | "coordinator" | "advisor" | "analyst" | "viewer"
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
      case_status: [
        "nuevo_contacto",
        "informacion_incompleta",
        "documentos_pendientes",
        "preanalisis_en_curso",
        "pendiente_perfilamiento",
        "perfilamiento_realizado",
        "oferta_enviada",
        "oferta_aceptada",
        "certificados_pendientes",
        "certificados_cargados",
        "pago_cartera_tramite",
        "paz_salvos_pendientes",
        "libranza_tramite",
        "pendiente_visacion",
        "desembolso_realizado",
        "no_viable",
        "seguimiento_futuro",
        "cerrado",
      ],
      certificate_status: ["pendiente", "vigente", "vencido", "cargado"],
      communication_type: ["llamada", "correo", "whatsapp", "nota_interna"],
      debt_payment_status: ["pendiente", "en_tramite", "pagado"],
      disbursement_status: ["pendiente", "en_proceso", "realizado"],
      document_category: [
        "identidad",
        "desprendibles_nomina",
        "certificado_saldo",
        "soporte_pago",
        "paz_y_salvo",
        "soporte_perfilamiento",
        "soporte_desembolso",
        "otro",
      ],
      document_status: ["pendiente", "recibido", "rechazado", "vencido"],
      followup_reason: [
        "bajada_tasas",
        "aumento_nomina",
        "fin_embargo",
        "otro",
      ],
      followup_status: ["pendiente", "reprogramado", "completado", "cancelado"],
      libranza_status: [
        "pendiente",
        "en_tramite",
        "enviada",
        "visada",
        "rechazada",
      ],
      libranza_type: ["digital", "manual"],
      offer_status: ["borrador", "enviada", "aceptada", "rechazada"],
      payment_status: ["pendiente", "pagado", "parcial"],
      paz_status: ["pendiente", "solicitado", "recibido"],
      task_priority: ["baja", "media", "alta"],
      task_status: ["abierta", "en_progreso", "completada", "cancelada"],
      user_role: ["admin", "coordinator", "advisor", "analyst", "viewer"],
    },
  },
} as const
