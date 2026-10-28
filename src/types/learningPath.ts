/**
 * LIFEPath AI — Personalized Learning Path Types (Module 11)
 *
 * Domain types for personalized vocational curriculum generation,
 * step sequencing, pedagogical stages, progress tracking, and persistence.
 */

export type LearningPathStage =
  | "foundational"
  | "skill_building"
  | "guided_practice"
  | "practical_application"
  | "readiness_assessment";

export type LearningStepStatus = "not_started" | "in_progress" | "completed";

export interface LearningResource {
  title: string;
  title_te?: string;
  url?: string;
  provider?: string;
  provider_te?: string;
  type: "portal" | "guide" | "interactive" | "reference";
  is_verified: boolean;
}

export interface LearningStep {
  step_id: string;
  sequence_order: number;
  stage: LearningPathStage;
  title: string;
  title_te: string;
  learning_objective: string;
  learning_objective_te: string;
  skill_id?: string;
  skill_name: string;
  skill_name_te: string;
  explanation: string;
  explanation_te: string;
  practice_task: string;
  practice_task_te: string;
  why_included: string;
  why_included_te: string;
  estimated_duration: string;
  estimated_duration_te: string;
  estimated_hours: number;
  status: LearningStepStatus;
  resource?: LearningResource;
  is_revision?: boolean;
  completed_at?: string;
}

export interface LearningPathSummary {
  total_steps: number;
  completed_steps: number;
  in_progress_steps: number;
  not_started_steps: number;
  progress_percentage: number;
  estimated_total_hours: number;
}

export interface PersonalizedLearningPath {
  pathway_id: string;
  pathway_title: string;
  pathway_title_te: string;
  pathway_sector: string;
  pathway_sector_te: string;
  user_id: string;
  steps: LearningStep[];
  summary: LearningPathSummary;
  created_at: string;
  updated_at: string;
  disclaimer: string;
  disclaimer_te: string;
  source: "supabase" | "local_fallback";
}

export interface StepStatusUpdateParams {
  userId: string;
  pathwayId: string;
  stepId: string;
  status: LearningStepStatus;
}

export interface UserLearningPathProgressRecord {
  user_id: string;
  pathway_id: string;
  step_id: string;
  status: LearningStepStatus;
  updated_at: string;
  completed_at?: string;
}
