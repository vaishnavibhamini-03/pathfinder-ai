/**
 * Supabase Database Schema Definitions
 * Includes qualification and livelihood tables.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface NsqfQualificationRow {
  id?: string | undefined;
  nsqf_id?: string | undefined;
  title?: string | undefined;
  sector?: string | undefined;
  level?: number | string | undefined;
  description?: string | null | undefined;
  created_at?: string | undefined;
  [key: string]: unknown;
}

export interface SkillRow {
  id?: string | undefined;
  skill_id?: string | undefined;
  name?: string | undefined;
  category?: string | undefined;
  description?: string | null | undefined;
  created_at?: string | undefined;
  [key: string]: unknown;
}

export interface PathwayRow {
  id?: string | undefined;
  pathway_id?: string | undefined;
  title?: string | undefined;
  sector?: string | undefined;
  description?: string | null | undefined;
  created_at?: string | undefined;
  [key: string]: unknown;
}

export interface Database {
  public: {
    Tables: {
      nsqf_qualifications: {
        Row: NsqfQualificationRow;
        Insert: NsqfQualificationRow;
        Update: Partial<NsqfQualificationRow>;
      };
      skills: {
        Row: SkillRow;
        Insert: SkillRow;
        Update: Partial<SkillRow>;
      };
      pathways: {
        Row: PathwayRow;
        Insert: PathwayRow;
        Update: Partial<PathwayRow>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
