// Reflète orbit/supabase/schema.sql, au format des types générés par la CLI Supabase.
// À mettre à jour à chaque modification du schéma.

export type BillingCycle = 'monthly' | 'yearly';

export type Database = {
  public: {
    Tables: {
      tags: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          color: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          color: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          color?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          price: number;
          billing_cycle: BillingCycle;
          start_date: string;
          tag_id: string | null;
          website: string | null;
          is_paused: boolean;
          created_at: string;
          updated_at: string;
          is_trial: boolean;
          manage_url: string | null;
          paused_at: string | null;
        };
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          price: number;
          billing_cycle: BillingCycle;
          start_date: string;
          tag_id?: string | null;
          website?: string | null;
          is_paused?: boolean;
          created_at?: string;
          updated_at?: string;
          is_trial?: boolean;
          manage_url?: string | null;
          paused_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          price?: number;
          billing_cycle?: BillingCycle;
          start_date?: string;
          tag_id?: string | null;
          website?: string | null;
          is_paused?: boolean;
          created_at?: string;
          updated_at?: string;
          is_trial?: boolean;
          manage_url?: string | null;
          paused_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'subscriptions_tag_id_fkey';
            columns: ['tag_id'];
            isOneToOne: false;
            referencedRelation: 'tags';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

export type Tag = Database['public']['Tables']['tags']['Row'];
export type Subscription = Database['public']['Tables']['subscriptions']['Row'];
