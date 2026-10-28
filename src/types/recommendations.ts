/**
 * LIFEPath AI — Recommendations Type Definitions (Module 9)
 *
 * Types for personalized livelihood and career pathway recommendations,
 * multi-dimensional scoring breakdowns, suitability classifications,
 * and user shortlisting/rejection preferences.
 */

import type { LivelihoodPathway } from "./skillGaps";
import type { MappedSkillRecord } from "./skills";
import type { Language } from "@/translations";

export type SuitabilityLevel =
  | "explore_now"
  | "consider_after_training"
  | "needs_verification";

export type WorkType = "wage" | "self_employment" | "both";

export type EducationRequirementLevel =
  | "no_formal"
  | "primary"
  | "8th_pass"
  | "10th_pass"
  | "12th_pass"
  | "diploma_degree";

export interface MatchScoreBreakdown {
  skillMatch: number;        // 0 - 30 points
  interestMatch: number;     // 0 - 20 points
  experienceMatch: number;   // 0 - 15 points
  livelihoodMatch: number;   // 0 - 15 points
  educationMatch: number;    // 0 - 10 points
  gapFeasibility: number;    // 0 - 10 points
  locationMatch: number;     // 0 - 5 points
  totalScore: number;        // 0 - 100 points
}

export interface MatchReason {
  type: "skills" | "interests" | "experience" | "preference" | "education" | "transferable";
  title: string;
  title_te: string;
  description: string;
  description_te: string;
}

export interface PathwayRecommendation {
  pathway_id: string;
  pathway: LivelihoodPathway;
  suitability: SuitabilityLevel;
  suitability_label: string;
  suitability_label_te: string;
  score: MatchScoreBreakdown;
  match_reasons: MatchReason[];
  demonstrated_skills: {
    skill_id: string;
    name: string;
    name_te: string;
    is_confirmed: boolean;
  }[];
  transferable_skills: {
    skill_id: string;
    name: string;
    name_te: string;
    source: string;
  }[];
  skill_gaps: {
    skill_id: string;
    name: string;
    name_te: string;
    requirement_type: "mandatory" | "optional";
  }[];
  uncertain_skills: {
    skill_id: string;
    name: string;
    name_te: string;
    confirmation_needed: boolean;
  }[];
  suggested_next_step: string;
  suggested_next_step_te: string;
  is_shortlisted?: boolean;
  is_rejected?: boolean;
}

export interface UserRecommendationPreferences {
  user_id: string;
  shortlisted_pathway_ids: string[];
  rejected_pathway_ids: string[];
  updated_at: string;
}

export interface RecommendationEngineParams {
  userId: string;
  userSkills: MappedSkillRecord[];
  profile?: import("@/services/adaptiveAssessmentService").StructuredAssessmentProfile | null;
  studentProfile?: import("@/services/profileService").StudentProfile | null;
  preferences?: UserRecommendationPreferences;
  language: Language;
}

export interface RecommendationResult {
  userId: string;
  recommendations: PathwayRecommendation[];
  totalEvaluated: number;
  shortlistedCount: number;
  rejectedCount: number;
  isSufficientEvidence: boolean;
  explanationNote?: string;
  explanationNote_te?: string;
  generatedAt: string;
}
