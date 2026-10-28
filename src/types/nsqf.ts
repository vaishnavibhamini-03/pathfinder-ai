/**
 * LIFEPath AI — NSQF Qualification Alignment Types (Module 10)
 *
 * Types for National Skills Qualifications Framework (NSQF) qualification records,
 * candidate skill alignments, official verification states, and skill coverage.
 */

import type { MappedSkillRecord } from "./skills";
import type { LivelihoodPathway } from "./skillGaps";
import type { Language } from "@/translations";

export type NsqfVerificationStatus =
  | "verified"
  | "needs_verification"
  | "expired"
  | "provisional_reference";

export type SkillMappingVerificationStatus =
  | "candidate_mapping"
  | "verified_nos";

export interface QualificationSkillRequirement {
  skill_name: string;
  skill_category: string;
  requirement_type: "required" | "elective" | "optional";
  mapped_canonical_id?: string;
  verification_status: SkillMappingVerificationStatus;
  review_notes?: string;
}

export interface NsqfQualification {
  id: string | number;
  qualification_code?: string;
  qualification_title: string;
  qualification_title_te?: string;
  sector: string;
  sector_te?: string;
  job_role: string;
  job_role_te?: string;
  nsqf_level?: number;
  duration_hours?: number;
  awarding_body?: string;
  qualification_status: string;
  qualification_status_te?: string;
  verification_status: NsqfVerificationStatus;
  validity_end_date?: string;
  official_source_url?: string;
  review_notes?: string;
  skills: QualificationSkillRequirement[];
  related_pathway_ids: string[];
  is_database_backed?: boolean;
}

export interface QualificationSkillAlignmentItem {
  skill_name: string;
  skill_category: string;
  requirement_type: "required" | "optional";
  status: "demonstrated" | "partially_demonstrated" | "needs_confirmation" | "not_demonstrated";
  status_label: string;
  status_label_te: string;
  matched_user_skill?: MappedSkillRecord;
  evidence?: string;
}

export interface QualificationAlignmentResult {
  qualification: NsqfQualification;
  relevance_score: number; // 0 - 100
  match_reasons: string[];
  match_reasons_te: string[];
  demonstrated_skills: QualificationSkillAlignmentItem[];
  partially_demonstrated_skills: QualificationSkillAlignmentItem[];
  needs_confirmation_skills: QualificationSkillAlignmentItem[];
  not_demonstrated_skills: QualificationSkillAlignmentItem[];
  optional_skills: QualificationSkillAlignmentItem[];
  required_skills_count: number;
  required_demonstrated_count: number;
  required_coverage_percentage: number | null;
  is_coverage_reliable: boolean;
  certification_advisory: string;
  certification_advisory_te: string;
}

export interface NsqfAlignmentParams {
  userId: string;
  pathway: LivelihoodPathway;
  userSkills: MappedSkillRecord[];
  qualifications?: NsqfQualification[];
  language: Language;
}
