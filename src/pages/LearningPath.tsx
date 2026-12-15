/**
 * LIFEPath AI — Learning Path & NSQF Qualification Alignment Page (Modules 10 & 11)
 *
 * Provides a dedicated learner experience for:
 * 1. Personalized Learning Path (Module 11): Step-by-step vocational curriculum
 *    tailored to the learner's skill gaps with interactive status tracking.
 * 2. NSQF Qualification Standards (Module 10): Formal comparison against official
 *    National Qualifications Register (NQR) vocational standards.
 */

import { useEffect, useState } from "react";
import { Award, Target, Sparkles, Loader2, BookOpen, Layers } from "lucide-react";
import { Button, ButtonLink } from "@/components/Button";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getAssessment } from "@/services/assessmentService";
import { getLivelihoodPathways, getPathwayById } from "@/services/pathwayService";
import { extractSkillsFromAssessment } from "@/services/skillNormalizationService";
import { loadUserSkills, saveUserSkills } from "@/services/skillPersistenceService";
import { LearningPathView } from "@/components/learning/LearningPathView";
import { NsqfAlignmentView } from "@/components/qualifications/NsqfAlignmentView";
import type { MappedSkillRecord } from "@/types/skills";
import type { LivelihoodPathway } from "@/types/skillGaps";
import { cn } from "@/lib/utils";

export function LearningPathPage() {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [isLoading, setIsLoading] = useState(true);
  const [userSkills, setUserSkills] = useState<MappedSkillRecord[]>([]);
  const [allPathways] = useState<LivelihoodPathway[]>(() => getLivelihoodPathways());

  const [selectedPathwayId, setSelectedPathwayId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const paramPathway = params.get("pathway");
      if (paramPathway && getPathwayById(paramPathway)) {
        return paramPathway;
      }
    }
    return "pw-agri-01";
  });

  const [activeTab, setActiveTab] = useState<"learning_path" | "nsqf_standards">(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "nsqf") {
        return "nsqf_standards";
      }
    }
    return "learning_path";
  });

  const isTe = language === "te";

  // Load user skills from Module 7
  useEffect(() => {
    if (!user) return;
    let isMounted = true;

    (async () => {
      setIsLoading(true);
      try {
        const res = await loadUserSkills(user.id);
        let loaded = res.skills || [];

        if (loaded.length === 0) {
          const assessment = getAssessment(user.id);
          const extracted = extractSkillsFromAssessment({
            userId: user.id,
            assessment,
            language,
          });
          if (extracted.skills.length > 0) {
            loaded = extracted.skills;
            await saveUserSkills(user.id, loaded);
          }
        }

        if (isMounted) {
          setUserSkills(loaded);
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

  const currentPathway = getPathwayById(selectedPathwayId) || allPathways[0]!;

  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10 space-y-8">
      {/* Page Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-accent">
            {t("dashboard.welcomeUser")}, {user.full_name}
          </p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl text-foreground flex items-center gap-2.5">
            <BookOpen className="size-8 text-primary" />
            {t("learning.title")}
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground text-sm sm:text-base">
            {t("learning.subtitle")}
          </p>
        </div>

        {/* Quick Cross-Navigation Links */}
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink to="/recommendations" variant="secondary" size="sm">
            <Sparkles className="size-4 mr-1.5" />
            {t("dashboard.recommendations.action")}
          </ButtonLink>
          <ButtonLink to="/skill-gaps" variant="ghost" size="sm">
            <Target className="size-4 mr-1.5" />
            {t("dashboard.gaps.action")}
          </ButtonLink>
        </div>
      </header>

      {/* Top Module 10 / Module 11 Tabs */}
      <div className="flex border-b border-border">
        <button
          type="button"
          onClick={() => setActiveTab("learning_path")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
            activeTab === "learning_path"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <Layers className="size-4" />
          <span>{t("learning.tab.learningPath")}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("nsqf_standards")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
            activeTab === "nsqf_standards"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <Award className="size-4 text-amber-500" />
          <span>{t("learning.tab.nsqfQualifications")}</span>
        </button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="size-8 animate-spin mb-3 text-primary" />
          <p className="text-sm">
            {isTe
              ? "మీ అభ్యాస ప్రణాళికను లోడ్ చేస్తున్నాము..."
              : "Loading your vocational learning path..."}
          </p>
        </div>
      ) : activeTab === "learning_path" ? (
        /* Module 11: Personalized Learning Path View */
        <LearningPathView
          userId={user.id}
          userSkills={userSkills}
          allPathways={allPathways}
          selectedPathway={currentPathway}
          onSelectPathway={(id) => setSelectedPathwayId(id)}
        />
      ) : (
        /* Module 10: NSQF Qualification Standards View */
        <NsqfAlignmentView
          userId={user.id}
          userSkills={userSkills}
          allPathways={allPathways}
          selectedPathway={currentPathway}
          onSelectPathway={(id) => setSelectedPathwayId(id)}
        />
      )}
    </div>
  );
}
