<<<<<<< Updated upstream
import type { StructuredAssessmentProfile, AdaptiveMessage } from "./adaptiveAssessmentService";
import { createEmptyStructuredProfile } from "./adaptiveAssessmentService";
import { trackAnalyticsEvent } from "./adminService";
=======
export type MultilingualText = {
  en: string;
  te: string;
};

export type AssessmentQuestion = {
  questionId: string;
  text: MultilingualText;
};

export const MOCK_QUESTIONS: AssessmentQuestion[] = [
  { questionId: 'q1', text: { en: 'Welcome! Are you currently studying, working, or looking for opportunities?', te: 'స్వాగతం! మీరు ప్రస్తుతం చదువుతున్నారా, పనిచేస్తున్నారా లేదా అవకాశాల కోసం వెతుకుతున్నారా?' } },
  { questionId: 'q2', text: { en: 'What is your highest level of education?', te: 'మీ అత్యున్నత విద్యార్హత ఏమిటి?' } },
  { questionId: 'q3', text: { en: 'Do you have any specific technical or vocational skills?', te: 'మీకు ఏదైనా నిర్దిష్ట సాంకేతిక లేదా వృత్తిపరమైన నైపుణ్యాలు ఉన్నాయా?' } },
  { questionId: 'q4', text: { en: 'What kind of work or industry interests you the most?', te: 'ఎటువంటి పని లేదా పరిశ్రమపై మీకు ఎక్కువ ఆసక్తి ఉంది?' } },
  { questionId: 'q5', text: { en: 'Are you looking for wage employment, or do you want to start your own business?', te: 'మీరు వేతన ఉపాధి కోసం చూస్తున్నారా లేదా మీ స్వంత వ్యాపారాన్ని ప్రారంభించాలనుకుంటున్నారా?' } },
  { questionId: 'q6', text: { en: 'Have you participated in any traditional family occupation?', te: 'మీరు ఏదైనా సాంప్రదాయ కుటుంబ వృత్తిలో పాల్గొన్నారా?' } },
  { questionId: 'q7', text: { en: 'Are you open to relocating for training or job opportunities?', te: 'శిక్షణ లేదా ఉద్యోగ అవకాశాల కోసం మీరు వేరే ప్రదేశానికి వెళ్ళడానికి సిద్ధంగా ఉన్నారా?' } },
  { questionId: 'q8', text: { en: 'Thank you. Is there anything else you would like to add before we generate your recommendations?', te: 'ధన్యవాదాలు. మేము మీ సిఫార్సులను రూపొందించే ముందు మీరు ఇంకేమైనా చెప్పాలనుకుంటున్నారా?' } }
];
>>>>>>> Stashed changes

export type AssessmentAnswer = { question: number; value: string };

export type AssessmentState = {
  session_id?: string;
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
  education_level?: string;
  qualification?: string;
  skills?: string[];
  experience?: string;
  current_livelihood?: string;
  interests?: string[];
  employment_preference?: string;
  location_context?: string;
};

const API_URL = (import.meta.env as Record<string, string>)['VITE_API_URL'] || 'http://127.0.0.1:8000';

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

<<<<<<< Updated upstream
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
=======
export async function getAssessment(userId: string): Promise<AssessmentState> {
  // We can fetch an active assessment if needed, returning empty for now
  return emptyAssessment(); 
}

export async function startAssessment(userId: string): Promise<string> {
  const res = await fetch(`${API_URL}/api/assessment/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId })
  });
  if (!res.ok) throw new Error("Could not start assessment");
  const data = await res.json();
  return data.session_id;
>>>>>>> Stashed changes
}

export async function submitResponse(sessionId: string, questionId: string, response: string, language: string): Promise<void> {
  await fetch(`${API_URL}/api/assessment/${sessionId}/response`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question_id: questionId, response, language })
  });
}

export async function completeAssessment(sessionId: string): Promise<void> {
  await fetch(`${API_URL}/api/assessment/${sessionId}/complete`, { method: 'POST' });
}
