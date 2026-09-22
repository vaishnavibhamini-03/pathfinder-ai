/**
 * Future AI service boundary. No external AI, classification, analysis, or
 * recommendation requests are made in the current frontend demonstration.
 */
import type { AssessmentAnswer, ExtractedProfileDraft } from "./assessmentService";

export type AssessmentSession = { id: string; answers: AssessmentAnswer[] };
export type FutureAnalysis = { profile: ExtractedProfileDraft; ready: boolean };

export async function startAssessment(): Promise<AssessmentSession> {
  return { id: "local", answers: [] };
}

export async function sendAssessmentResponse(session: AssessmentSession, answer: AssessmentAnswer) {
  return { ...session, answers: [...session.answers, answer] };
}

export async function extractProfile(): Promise<FutureAnalysis> {
  throw new Error("Profile analysis is not connected yet.");
}

export async function analyzeSkillGaps(): Promise<never> {
  throw new Error("Skill-gap analysis is not connected yet.");
}

export async function generateRecommendations(): Promise<never> {
  throw new Error("Recommendations are not connected yet.");
}
