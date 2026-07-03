export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          name: string
          industry: string | null
          size: number | null
          logo_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          industry?: string | null
          size?: number | null
          logo_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          industry?: string | null
          size?: number | null
          logo_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          role: 'employee' | 'hr' | 'admin'
          company_id: string | null
          avatar_url: string | null
          department: string | null
          onboarding_completed: boolean
          created_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          role: 'employee' | 'hr' | 'admin'
          company_id?: string | null
          avatar_url?: string | null
          department?: string | null
          onboarding_completed?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          role?: 'employee' | 'hr' | 'admin'
          company_id?: string | null
          avatar_url?: string | null
          department?: string | null
          onboarding_completed?: boolean
          created_at?: string
        }
      }
      employee_profiles: {
        Row: {
          user_id: string
          date_of_birth: string | null
          gender: string | null
          height_cm: number | null
          weight_kg: number | null
          health_goals: string[] | null
          dietary_preferences: string[] | null
          medical_conditions: string[] | null
        }
        Insert: {
          user_id: string
          date_of_birth?: string | null
          gender?: string | null
          height_cm?: number | null
          weight_kg?: number | null
          health_goals?: string[] | null
          dietary_preferences?: string[] | null
          medical_conditions?: string[] | null
        }
        Update: {
          user_id?: string
          date_of_birth?: string | null
          gender?: string | null
          height_cm?: number | null
          weight_kg?: number | null
          health_goals?: string[] | null
          dietary_preferences?: string[] | null
          medical_conditions?: string[] | null
        }
      }
      subscriptions: {
        Row: {
          id: string
          company_id: string
          tier: 'essential' | 'personalized' | 'executive'
          employee_count: number
          price_per_employee: number
          start_date: string
          end_date: string
          status: 'active' | 'expired' | 'cancelled'
          created_at: string
        }
        Insert: {
          id?: string
          company_id: string
          tier: 'essential' | 'personalized' | 'executive'
          employee_count: number
          price_per_employee: number
          start_date: string
          end_date: string
          status: 'active' | 'expired' | 'cancelled'
          created_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          tier?: 'essential' | 'personalized' | 'executive'
          employee_count?: number
          price_per_employee?: number
          start_date?: string
          end_date?: string
          status?: 'active' | 'expired' | 'cancelled'
          created_at?: string
        }
      }
      employee_subscriptions: {
        Row: {
          id: string
          user_id: string
          subscription_id: string
          tier: string
          assigned_at: string
          assigned_by: string | null
        }
        Insert: {
          id?: string
          user_id: string
          subscription_id: string
          tier: string
          assigned_at?: string
          assigned_by?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          subscription_id?: string
          tier?: string
          assigned_at?: string
          assigned_by?: string | null
        }
      }
      invites: {
        Row: {
          id: string
          email: string
          name: string
          company_id: string
          subscription_id: string
          tier: 'essential' | 'personalized' | 'executive'
          department: string
          token: string
          expires_at: string
          used: boolean
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          company_id: string
          subscription_id: string
          tier: 'essential' | 'personalized' | 'executive'
          department: string
          token: string
          expires_at: string
          used?: boolean
          created_by: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          company_id?: string
          subscription_id?: string
          tier?: 'essential' | 'personalized' | 'executive'
          department?: string
          token?: string
          expires_at?: string
          used?: boolean
          created_by?: string | null
          created_at?: string
        }
      }
      wellness_kits: {
        Row: {
          id: string
          name: string
          description: string | null
          tier_eligibility: string[]
          image_url: string | null
          contents: Json | null
          category: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          tier_eligibility: string[]
          image_url?: string | null
          contents?: Json | null
          category?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          tier_eligibility?: string[]
          image_url?: string | null
          contents?: Json | null
          category?: string | null
          is_active?: boolean
          created_at?: string
        }
      }
      kit_orders: {
        Row: {
          id: string
          user_id: string
          kit_id: string
          status: 'ordered' | 'packed' | 'shipped' | 'delivered'
          tracking_number: string | null
          estimated_delivery: string | null
          ordered_at: string
          delivered_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          kit_id: string
          status: 'ordered' | 'packed' | 'shipped' | 'delivered'
          tracking_number?: string | null
          estimated_delivery?: string | null
          ordered_at?: string
          delivered_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          kit_id?: string
          status?: 'ordered' | 'packed' | 'shipped' | 'delivered'
          tracking_number?: string | null
          estimated_delivery?: string | null
          ordered_at?: string
          delivered_at?: string | null
        }
      }
      nutritionists: {
        Row: {
          id: string
          name: string
          email: string
          credentials: string | null
          specializations: string[] | null
          bio: string | null
          avatar_url: string | null
          rating: number | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          credentials?: string | null
          specializations?: string[] | null
          bio?: string | null
          avatar_url?: string | null
          rating?: number | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          credentials?: string | null
          specializations?: string[] | null
          bio?: string | null
          avatar_url?: string | null
          rating?: number | null
          is_active?: boolean
          created_at?: string
        }
      }
      consultations: {
        Row: {
          id: string
          user_id: string
          nutritionist_id: string
          scheduled_at: string
          status: 'scheduled' | 'completed' | 'cancelled'
          video_link: string | null
          pre_questionnaire: Json | null
          summary: string | null
          action_plan: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          nutritionist_id: string
          scheduled_at: string
          status: 'scheduled' | 'completed' | 'cancelled'
          video_link?: string | null
          pre_questionnaire?: Json | null
          summary?: string | null
          action_plan?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          nutritionist_id?: string
          scheduled_at?: string
          status?: 'scheduled' | 'completed' | 'cancelled'
          video_link?: string | null
          pre_questionnaire?: Json | null
          summary?: string | null
          action_plan?: string | null
          created_at?: string
        }
      }
      diagnostic_tests: {
        Row: {
          id: string
          name: string
          description: string | null
          category: string | null
          preparation_instructions: string | null
          is_active: boolean
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          category?: string | null
          preparation_instructions?: string | null
          is_active?: boolean
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          category?: string | null
          preparation_instructions?: string | null
          is_active?: boolean
        }
      }
      partner_labs: {
        Row: {
          id: string
          name: string
          address: string | null
          city: string | null
          lat: number | null
          lng: number | null
          contact: string | null
          services: string[] | null
          is_active: boolean
        }
        Insert: {
          id?: string
          name: string
          address?: string | null
          city?: string | null
          lat?: number | null
          lng?: number | null
          contact?: string | null
          services?: string[] | null
          is_active?: boolean
        }
        Update: {
          id?: string
          name?: string
          address?: string | null
          city?: string | null
          lat?: number | null
          lng?: number | null
          contact?: string | null
          services?: string[] | null
          is_active?: boolean
        }
      }
      diagnostic_bookings: {
        Row: {
          id: string
          user_id: string
          test_id: string
          lab_id: string
          scheduled_at: string
          status: 'scheduled' | 'completed' | 'cancelled'
          report_url: string | null
          result_summary: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          test_id: string
          lab_id: string
          scheduled_at: string
          status: 'scheduled' | 'completed' | 'cancelled'
          report_url?: string | null
          result_summary?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          test_id?: string
          lab_id?: string
          scheduled_at?: string
          status?: 'scheduled' | 'completed' | 'cancelled'
          report_url?: string | null
          result_summary?: Json | null
          created_at?: string
        }
      }
      habit_logs: {
        Row: {
          id: string
          user_id: string
          log_date: string
          steps: number | null
          calories_in: number | null
          calories_out: number | null
          sleep_hours: number | null
          stress_level: number | null
          water_ml: number | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          log_date: string
          steps?: number | null
          calories_in?: number | null
          calories_out?: number | null
          sleep_hours?: number | null
          stress_level?: number | null
          water_ml?: number | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          log_date?: string
          steps?: number | null
          calories_in?: number | null
          calories_out?: number | null
          sleep_hours?: number | null
          stress_level?: number | null
          water_ml?: number | null
          notes?: string | null
          created_at?: string
        }
      }
      ai_chat_sessions: {
        Row: {
          id: string
          user_id: string
          title: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      ai_chat_messages: {
        Row: {
          id: string
          session_id: string
          role: 'user' | 'assistant'
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          role: 'user' | 'assistant'
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          role?: 'user' | 'assistant'
          content?: string
          created_at?: string
        }
      }
      badges: {
        Row: {
          id: string
          name: string
          description: string | null
          icon_url: string | null
          criteria: Json | null
          points_value: number
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          icon_url?: string | null
          criteria?: Json | null
          points_value: number
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          icon_url?: string | null
          criteria?: Json | null
          points_value?: number
        }
      }
      user_badges: {
        Row: {
          id: string
          user_id: string
          badge_id: string
          earned_at: string
        }
        Insert: {
          id?: string
          user_id: string
          badge_id: string
          earned_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          badge_id?: string
          earned_at?: string
        }
      }
      gamification_events: {
        Row: {
          id: string
          user_id: string
          event_type: string
          points: number
          reference_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          event_type: string
          points: number
          reference_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          event_type?: string
          points?: number
          reference_id?: string | null
          created_at?: string
        }
      }
      wellness_challenges: {
        Row: {
          id: string
          company_id: string
          name: string
          description: string | null
          start_date: string
          end_date: string
          type: string | null
          goal_metric: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          company_id: string
          name: string
          description?: string | null
          start_date: string
          end_date: string
          type?: string | null
          goal_metric?: string | null
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          name?: string
          description?: string | null
          start_date?: string
          end_date?: string
          type?: string | null
          goal_metric?: string | null
          created_by?: string | null
          created_at?: string
        }
      }
      challenge_participants: {
        Row: {
          challenge_id: string
          user_id: string
          current_value: number
          joined_at: string
        }
        Insert: {
          challenge_id: string
          user_id: string
          current_value?: number
          joined_at?: string
        }
        Update: {
          challenge_id?: string
          user_id?: string
          current_value?: number
          joined_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          body: string | null
          read: boolean
          action_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          body?: string | null
          read?: boolean
          action_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          body?: string | null
          read?: boolean
          action_url?: string | null
          created_at?: string
        }
      }
      hr_reports: {
        Row: {
          id: string
          company_id: string
          report_type: string
          generated_at: string
          generated_by: string | null
          data: Json | null
          file_url: string | null
        }
        Insert: {
          id?: string
          company_id: string
          report_type: string
          generated_at?: string
          generated_by?: string | null
          data?: Json | null
          file_url?: string | null
        }
        Update: {
          id?: string
          company_id?: string
          report_type?: string
          generated_at?: string
          generated_by?: string | null
          data?: Json | null
          file_url?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
