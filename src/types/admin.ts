/**
 * LIFEPath AI — Admin Dashboard and Analytics Types (Module 13)
 *
 * Domain types for role-based access control (RBAC), aggregate metrics,
 * time-series data, distribution breakdowns, date filtering, and privacy-protected user views.
 */

export type UserRole = "admin" | "student" | "counselor";

export type AnalyticsEventType =
  | "user_registered"
  | "assessment_started"
  | "assessment_completed"
  | "recommendation_viewed"
  | "learning_path_created"
  | "learning_step_completed"
  | "opportunity_search_performed";

export interface AnalyticsEventRecord {
  id: string;
  event_name: AnalyticsEventType;
  user_id?: string;
  pathway_id?: string;
  skill_id?: string;
  category?: string;
  location?: string;
  created_at: string; // ISO string
}

export type AdminDateRangePreset = "7d" | "30d" | "all" | "custom";

export interface AdminDateFilterState {
  preset: AdminDateRangePreset;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export interface AdminSummaryMetrics {
  total_registered_users: number;
  new_users_in_period: number;
  assessment_starts: number;
  assessment_completions: number;
  assessment_completion_rate: number; // percentage (0 - 100)
  skills_identified_count: number;
  learning_paths_created: number;
  learning_step_completion_rate: number; // percentage (0 - 100)
  total_learning_steps_completed: number;
  opportunity_searches_count: number;
}

export interface TimeSeriesActivityPoint {
  date: string; // e.g. "Oct 21"
  rawDate: string; // "YYYY-MM-DD"
  registrations: number;
  assessmentStarts: number;
  assessmentCompletions: number;
  stepsCompleted: number;
}

export interface PathwayDistributionItem {
  pathway_id: string;
  title: string;
  title_te: string;
  count: number;
  percentage: number;
}

export interface SkillGapDistributionItem {
  skill_name: string;
  skill_name_te: string;
  count: number;
  category: string;
}

export interface OpportunitySearchCategoryItem {
  category: string;
  label: string;
  label_te: string;
  count: number;
}

export interface PrivacyProtectedUserRecord {
  user_id: string; // Anonymized/truncated ID
  registered_at: string;
  role: UserRole;
  assessment_status: "completed" | "in_progress" | "not_started";
  learning_progress_percentage: number;
  preferred_language: string;
}

export interface AdminDashboardData {
  metrics: AdminSummaryMetrics;
  timeSeries: TimeSeriesActivityPoint[];
  pathwayDistribution: PathwayDistributionItem[];
  skillGapDistribution: SkillGapDistributionItem[];
  opportunityCategoryDistribution: OpportunitySearchCategoryItem[];
  recentUsers: PrivacyProtectedUserRecord[];
  dateRange: {
    startDate: string;
    endDate: string;
    preset: AdminDateRangePreset;
  };
  generatedAt: string;
}
