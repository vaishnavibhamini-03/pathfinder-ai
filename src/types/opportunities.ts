/**
 * LIFEPath AI — Local Livelihood Opportunities Domain Types (Module 12)
 *
 * Types for local livelihood opportunities, apprenticeships, training centres,
 * self-employment schemes, official portal discovery, filters, and user bookmarks.
 */

export type OpportunityCategory =
  | "jobs"
  | "apprenticeships"
  | "training_centres"
  | "entrepreneurship"
  | "agriculture_traditional"
  | "government_schemes"
  | "career_centres";

export type OpportunityVerificationType =
  | "verified_programme"
  | "portal_search"
  | "career_centre";

export type OpportunityWorkType =
  | "wage"
  | "self_employment"
  | "apprenticeship"
  | "training"
  | "hybrid";

export interface OpportunityLocation {
  state: string;
  state_te?: string;
  district?: string;
  district_te?: string;
  city?: string;
  is_pan_india?: boolean;
}

export interface OpportunityItem {
  id: string;
  title: string;
  title_te: string;
  provider: string;
  provider_te: string;
  category: OpportunityCategory;
  pathway_id?: string; // links to Module 9 Livelihood Pathways (e.g. pw-agri-01)
  sector: string;
  sector_te: string;
  location: OpportunityLocation;
  location_display: string;
  location_display_te: string;
  work_type: OpportunityWorkType;
  eligibility?: string;
  eligibility_te?: string;
  deadline?: string;
  deadline_te?: string;
  stipend_or_salary?: string;
  stipend_or_salary_te?: string;
  source_name: string;
  source_url: string;
  verification_type: OpportunityVerificationType;
  last_checked: string; // ISO date string (YYYY-MM-DD)
  is_verified: boolean;
  description: string;
  description_te: string;
  required_skills?: string[];
  relevance_reason?: string;
  relevance_reason_te?: string;
  portal_search_guidance?: string;
  portal_search_guidance_te?: string;
}

export interface OpportunitySearchFilters {
  locationQuery: string;
  category: OpportunityCategory | "all";
  pathwayId: string | "all";
  keyword: string;
  workType: OpportunityWorkType | "all";
  onlyBookmarked?: boolean;
}

export interface UserOpportunityBookmark {
  id?: string;
  user_id: string;
  opportunity_id: string;
  created_at: string;
  notes?: string;
}

export interface OpportunityVoiceQuery {
  rawText: string;
  detectedCategory?: OpportunityCategory;
  detectedPathwayId?: string;
  detectedLocation?: string;
  detectedWorkType?: OpportunityWorkType;
  feedbackEn: string;
  feedbackTe: string;
}
