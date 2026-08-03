export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          full_name: string | null;
          tier: "free" | "premium";
          subscription_start: string | null;
          subscription_end: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          tier?: "free" | "premium";
          subscription_start?: string | null;
          subscription_end?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          tier?: "free" | "premium";
          subscription_start?: string | null;
          subscription_end?: string | null;
          created_at?: string;
        };
      };
      chat_sessions: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      chat_messages: {
        Row: {
          id: string;
          session_id: string;
          role: "user" | "assistant";
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          role: "user" | "assistant";
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          role?: "user" | "assistant";
          content?: string;
          created_at?: string;
        };
      };
      documents: {
        Row: {
          id: string;
          user_id: string;
          type: "draft" | "material";
          original_name: string;
          storage_path: string;
          extracted_text: string | null;
          page_count: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: "draft" | "material";
          original_name: string;
          storage_path: string;
          extracted_text?: string | null;
          page_count?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: "draft" | "material";
          original_name?: string;
          storage_path?: string;
          extracted_text?: string | null;
          page_count?: number | null;
          created_at?: string;
        };
      };
      feedback_results: {
        Row: {
          id: string;
          document_id: string;
          feedback_json: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          feedback_json: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          feedback_json?: Json;
          created_at?: string;
        };
      };
      references: {
        Row: {
          id: string;
          user_id: string;
          query: string;
          source_data: Json;
          summary: string | null;
          citations: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          query: string;
          source_data: Json;
          summary?: string | null;
          citations?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          query?: string;
          source_data?: Json;
          summary?: string | null;
          citations?: Json | null;
          created_at?: string;
        };
      };
      flashcards: {
        Row: {
          id: string;
          document_id: string;
          question: string;
          answer: string;
          order_idx: number;
          is_ai_generated: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          question: string;
          answer: string;
          order_idx: number;
          is_ai_generated?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          question?: string;
          answer?: string;
          order_idx?: number;
          is_ai_generated?: boolean;
          created_at?: string;
        };
      };
      usage_counters: {
        Row: {
          id: string;
          user_id: string;
          feature: "brainstorm" | "feedback" | "search" | "summarize";
          count: number;
          period_start: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          feature: "brainstorm" | "feedback" | "search" | "summarize";
          count?: number;
          period_start: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          feature?: "brainstorm" | "feedback" | "search" | "summarize";
          count?: number;
          period_start?: string;
        };
      };
      api_key_pool: {
        Row: {
          id: string;
          provider: "gemini" | "openrouter";
          key_id: string;
          api_key: string;
          requests_today: number;
          reset_at: string;
          status: "active" | "exhausted";
          model_tier: "light" | "heavy";
          priority: number;
        };
        Insert: {
          id?: string;
          provider: "gemini" | "openrouter";
          key_id: string;
          api_key: string;
          requests_today?: number;
          reset_at: string;
          status?: "active" | "exhausted";
          model_tier: "light" | "heavy";
          priority?: number;
        };
        Update: {
          id?: string;
          provider?: "gemini" | "openrouter";
          key_id?: string;
          api_key?: string;
          requests_today?: number;
          reset_at?: string;
          status?: "active" | "exhausted";
          model_tier?: "light" | "heavy";
          priority?: number;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}