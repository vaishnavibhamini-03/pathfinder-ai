/**
 * LIFEPath AI — Module 7: Skill Mapping and Normalization Types
 *
 * Defines canonical skill categories, source types, confirmation statuses,
 * and structured skill mapping records for assessment analysis.
 */

export type SkillCategory =
  | "technical_digital"
  | "agriculture_allied"
  | "trade_practical"
  | "business_entrepreneurship"
  | "communication_service"
  | "administrative_data"
  | "creative_craft"
  | "other_occupational";

export type SourceType = "explicit" | "inferred" | "confirmed";

export type ConfirmationStatus = "pending" | "confirmed" | "rejected";

export interface CanonicalSkillDefinition {
  skill_id: string; // e.g. "sk-agr-01"
  canonical_name: string;
  canonical_name_te: string;
  category: SkillCategory;
  description: string;
  description_te: string;
  synonyms_en: string[];
  synonyms_te: string[];
}

export interface MappedSkillRecord {
  id: string; // Unique mapping record ID
  skill_id: string; // Reference to canonical skill ID
  user_id: string;
  original_term: string;
  canonical_name: string;
  canonical_name_te: string;
  category: SkillCategory;
  description: string;
  description_te: string;
  evidence: string;
  source_type: SourceType;
  confidence: number | null; // 0.0 to 1.0, or null
  language: "en" | "te" | string;
  confirmation_status: ConfirmationStatus;
  created_at: string;
  updated_at: string;
}

export interface SkillExtractionResult {
  skills: MappedSkillRecord[];
  explicitCount: number;
  inferredCount: number;
  confirmedCount: number;
  categories: SkillCategory[];
}
