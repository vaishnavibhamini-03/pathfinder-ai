/**
 * LIFEPath AI — Skill-Gap Analysis Types (Module 8)
 *
 * Types for pathway requirements, skill comparison, gap classifications,
 * prioritization, and persistence.
 */

import type { ConfirmationStatus, MappedSkillRecord, SkillCategory, SourceType } from "./skills";

export type SkillRequirementType = "mandatory" | "optional";

export type SkillGapStatus =
  | "demonstrated"
  | "partially_demonstrated"
  | "needs_confirmation"
  | "not_demonstrated";

export type ReadinessLevel =
  | "ready"
  | "near_ready"
  | "developing"
  | "early_stage";

export interface PathwaySkillRequirement {
  skill_id: string;
  name: string;
  name_te?: string;
  category: SkillCategory;
  requirement_type: SkillRequirementType;
  description: string;
  description_te?: string;
  prerequisite_skill_ids?: string[];
  practical_importance?: "high" | "medium" | "low";
}

export interface LivelihoodPathway {
  pathway_id: string;
  title: string;
  title_te: string;
  sector: string;
  sector_te: string;
  description: string;
  description_te: string;
  skills: PathwaySkillRequirement[];
  is_demo?: boolean;
  work_type?: "wage" | "self_employment" | "both";
  entry_education_level?: "no_formal" | "primary" | "8th_pass" | "10th_pass" | "12th_pass" | "diploma_degree";
  typical_activities?: string[];
  typical_activities_te?: string[];
  verification_status?: "prototype_entry" | "verified_catalog";
  verification_notes?: string;
}

export interface SkillGapItem {
  skill_id: string;
  canonical_name: string;
  canonical_name_te: string;
  category: SkillCategory;
  requirement_type: SkillRequirementType;
  status: SkillGapStatus;
  status_label: string;
  status_label_te: string;
  matched_user_skill?: MappedSkillRecord;
  evidence?: string;
  source_type?: SourceType;
  confirmation_status?: ConfirmationStatus;
  confidence?: number;
  reason: string;
  reason_te: string;
  priority_rank: number;
  learning_priority: "high" | "medium" | "low" | "none";
  next_step_hint: string;
  next_step_hint_te: string;
}

export interface SkillGapSummary {
  total_requirements: number;
  mandatory_total: number;
  mandatory_demonstrated: number;
  mandatory_partially_demonstrated: number;
  mandatory_needs_confirmation: number;
  mandatory_missing: number;
  optional_total: number;
  optional_demonstrated: number;
  readiness_percentage: number;
  readiness_level: ReadinessLevel;
}

export interface SkillGapAnalysisResult {
  analysis_id: string;
  user_id: string;
  pathway_id: string;
  pathway_title: string;
  pathway_title_te: string;
  pathway_sector: string;
  pathway_sector_te: string;
  timestamp: string;
  summary: SkillGapSummary;
  items: SkillGapItem[];
  demonstrated_skills: SkillGapItem[];
  partially_demonstrated_skills: SkillGapItem[];
  needs_confirmation_skills: SkillGapItem[];
  missing_required_skills: SkillGapItem[];
  optional_skills: SkillGapItem[];
  recommended_priorities: SkillGapItem[];
  error?: string;
}
