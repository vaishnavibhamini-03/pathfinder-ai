/**
 * LIFEPath AI — Recommendations Page (Module 9)
 *
 * Displays personalized livelihood and career pathway recommendations
 * based on user's assessment profile, normalized skills, and preferences.
 */

import { useEffect, useState } from "react";
import { Sparkles, ClipboardList, Loader2, Star, Target, Compass } from "lucide-react";
import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getAssessment } from "@/services/assessmentService";
import { getProfile, type StudentProfile } from "@/services/profileService";
import { extractSkillsFromAssessment } from "@/services/skillNormalizationService";
import { loadUserSkills, saveUserSkills } from "@/services/skillPersistenceService";
import {
  generateLivelihoodRecommendations,
  loadUserRecommendationPreferences,
  saveUserRecommendationPreferences,
} from "@/services/recommendationService";
import { RecommendationListView } from "@/components/recommendations/RecommendationListView";
import type { MappedSkillRecord } from "@/types/skills";
import type {
  RecommendationResult,
  UserRecommendationPreferences,
} from "@/types/recommendations";

export function RecommendationsPage() {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [isLoading, setIsLoading] = useState(true);
  const [userSkills, setUserSkills] = useState<MappedSkillRecord[]>([]);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [preferences, setPreferences] = useState<UserRecommendationPreferences>({
    user_id: user?.id || "",
    shortlisted_pathway_ids: [],
    rejected_pathway_ids: [],
    updated_at: new Date().toISOString(),
  });

  const isTe = language === "te";

  // Load user data, skills, and preferences
  useEffect(() => {
    if (!user) return;
    let isMounted = true;

    (async () => {
      setIsLoading(true);
      try {
        // 1. Load user skills from Module 7
        const skillsRes = await loadUserSkills(user.id);
        let loadedSkills = skillsRes.skills || [];

        // If no skills found, try extracting from assessment
        if (loadedSkills.length === 0) {
          const assessment = getAssessment(user.id);
          const extracted = extractSkillsFromAssessment({
            userId: user.id,
            assessment,
            language,
          });
          if (extracted.skills.length > 0) {
            loadedSkills = extracted.skills;
            await saveUserSkills(user.id, loadedSkills);
          }
        }

        // 2. Load recommendation preferences
        const loadedPrefs = await loadUserRecommendationPreferences(user.id);
        const prof = await getProfile(user, language);

        if (isMounted) {
          setUserSkills(loadedSkills);
          setPreferences(loadedPrefs);
          setStudentProfile(prof);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [user, language]);

  if (!user) return null;

  const assessment = getAssessment(user.id);
  // studentProfile loaded from state

  // Generate personalized recommendations
  const result: RecommendationResult = generateLivelihoodRecommendations({
    userId: user.id,
    userSkills,
    profile: assessment.profile ?? null,
    studentProfile,
    preferences,
    language,
  });

  // Shortlist toggle handler
  const handleShortlistToggle = async (pathwayId: string) => {
    const isAlreadyShortlisted = preferences.shortlisted_pathway_ids.includes(pathwayId);
    const updatedIds = isAlreadyShortlisted
      ? preferences.shortlisted_pathway_ids.filter((id) => id !== pathwayId)
      : [...preferences.shortlisted_pathway_ids, pathwayId];

    const nextPrefs: UserRecommendationPreferences = {
      ...preferences,
      shortlisted_pathway_ids: updatedIds,
      updated_at: new Date().toISOString(),
    };

    setPreferences(nextPrefs);
    await saveUserRecommendationPreferences(user.id, nextPrefs);
  };

  // Reject pathway handler
  const handleReject = async (pathwayId: string) => {
    const updatedIds = [...preferences.rejected_pathway_ids, pathwayId];
    const nextPrefs: UserRecommendationPreferences = {
      ...preferences,
      rejected_pathway_ids: updatedIds,
      shortlisted_pathway_ids: preferences.shortlisted_pathway_ids.filter((id) => id !== pathwayId),
      updated_at: new Date().toISOString(),
    };

    setPreferences(nextPrefs);
    await saveUserRecommendationPreferences(user.id, nextPrefs);
  };

  // Undo reject handler
  const handleUndoReject = async (pathwayId: string) => {
    const updatedIds = preferences.rejected_pathway_ids.filter((id) => id !== pathwayId);
    const nextPrefs: UserRecommendationPreferences = {
      ...preferences,
      rejected_pathway_ids: updatedIds,
      updated_at: new Date().toISOString(),
    };

    setPreferences(nextPrefs);
    await saveUserRecommendationPreferences(user.id, nextPrefs);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10 space-y-8">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-accent">
            {t("dashboard.welcomeUser")}, {user.full_name}
          </p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl text-foreground flex items-center gap-2">
            <Sparkles className="size-8 text-primary" />
            {t("recommendations.title")}
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground text-sm sm:text-base">
            {t("recommendations.subtitle")}
          </p>
        </div>

        {/* Quick Nav Links */}
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink to="/skill-gaps" variant="secondary" size="sm">
            <Target className="size-4 mr-1.5" />
            {t("dashboard.gaps.title")}
          </ButtonLink>
          <ButtonLink to="/assessment" variant="ghost" size="sm">
            <Compass className="size-4 mr-1.5" />
            {t("dashboard.viewAssessment")}
          </ButtonLink>
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="size-8 animate-spin mb-3 text-primary" />
          <p className="text-sm">
            {isTe ? "మీ ప్రొఫైల్ ఆధారంగా జీవనోపాధి మార్గాలను విశ్లేషిస్తున్నాము..." : "Matching livelihood pathways to your skills and profile..."}
          </p>
        </div>
      ) : !result.isSufficientEvidence || result.recommendations.length === 0 ? (
        /* Empty State */
        <Card className="rounded-xl p-8 sm:p-12 text-center" as="section">
          <div className="mx-auto max-w-md space-y-4">
            <span className="grid size-14 mx-auto place-items-center rounded-xl bg-primary/10 text-primary">
              <ClipboardList className="size-7" aria-hidden="true" />
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold">
              {t("recommendations.empty.title")}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {result.explanationNote || t("recommendations.empty.text")}
            </p>
            <div className="pt-2">
              <ButtonLink to="/assessment">
                <ClipboardList className="size-4 mr-1.5" />
                {t("recommendations.empty.action")}
              </ButtonLink>
            </div>
          </div>
        </Card>
      ) : (
        /* Recommendation List */
        <RecommendationListView
          recommendations={result.recommendations}
          shortlistedCount={preferences.shortlisted_pathway_ids.length}
          rejectedPathwayIds={preferences.rejected_pathway_ids}
          onShortlistToggle={handleShortlistToggle}
          onReject={handleReject}
          onUndoReject={handleUndoReject}
        />
      )}
    </div>
  );
}
