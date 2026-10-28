import type { StructuredAssessmentProfile, AdaptiveMessage } from "./adaptiveAssessmentService";
import { createEmptyStructuredProfile } from "./adaptiveAssessmentService";
import { trackAnalyticsEvent } from "./adminService";

export type AssessmentAnswer = { question: number; value: string };

export type AssessmentState = {
  currentQuestion: number;
  answers: AssessmentAnswer[];
  completed: boolean;
  updatedAt: string;
  // Extended fields for adaptive conversational assessment
  profile?: StructuredAssessmentProfile;
  messages?: AdaptiveMessage[];
  currentAreaIndex?: number;
  isReviewingSummary?: boolean;
  clarificationCount?: number;
  isFollowUpActive?: boolean;
};

export type ExtractedProfileDraft = {
  education: string;
  skills: string[];
  experience: string;
  traditionalOccupation: string;
  currentLivelihood: string;
  interests: string[];
  employmentPreference: string;
  localOpportunities: string;
  mobilityConsiderations: string;
};

const STORAGE_PREFIX = "lifepath-assessment-";

export function emptyAssessment(): AssessmentState {
  return {
    currentQuestion: 0,
    answers: [],
    completed: false,
    updatedAt: new Date(0).toISOString(),
    profile: createEmptyStructuredProfile(),
    messages: [],
    currentAreaIndex: 0,
    isReviewingSummary: false,
    clarificationCount: 0,
    isFollowUpActive: false,
  };
}

export function getAssessment(userId: string): AssessmentState {
  if (typeof window === "undefined") return emptyAssessment();
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (!raw) return emptyAssessment();
    const parsed = JSON.parse(raw) as Partial<AssessmentState>;
    return {
      ...emptyAssessment(),
      ...parsed,
      profile: parsed.profile || createEmptyStructuredProfile(),
      messages: parsed.messages || [],
      answers: parsed.answers || [],
      currentAreaIndex: typeof parsed.currentAreaIndex === "number" ? parsed.currentAreaIndex : (parsed.answers?.length || 0),
    };
  } catch {
    return emptyAssessment();
  }
}

export function saveAssessment(userId: string, state: AssessmentState): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(state));
    if (state.completed) {
      try {
        void trackAnalyticsEvent({
          event_name: "assessment_completed",
          userId,
        });
      } catch {}
    } else if (state.currentQuestion === 1 || state.answers?.length === 1) {
      try {
        void trackAnalyticsEvent({
          event_name: "assessment_started",
          userId,
        });
      } catch {}
    }
    return true;
  } catch {
    return false;
  }
}

export function restartAssessment(userId: string): AssessmentState {
  const next = emptyAssessment();
  if (typeof window !== "undefined") window.localStorage.removeItem(`${STORAGE_PREFIX}${userId}`);
  return next;
}
