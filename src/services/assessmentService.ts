export type AssessmentAnswer = { question: number; value: string };
export type AssessmentState = {
  currentQuestion: number;
  answers: AssessmentAnswer[];
  completed: boolean;
  updatedAt: string;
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
  return { currentQuestion: 0, answers: [], completed: false, updatedAt: new Date(0).toISOString() };
}

export function getAssessment(userId: string): AssessmentState {
  if (typeof window === "undefined") return emptyAssessment();
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    return raw ? (JSON.parse(raw) as AssessmentState) : emptyAssessment();
  } catch {
    return emptyAssessment();
  }
}

export function saveAssessment(userId: string, state: AssessmentState): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(state));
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
