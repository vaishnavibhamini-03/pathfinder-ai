import { useEffect, useState } from "react";
<<<<<<< Updated upstream
import { ClipboardList, Compass, Loader2, Sparkles, Target } from "lucide-react";
import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getAssessment } from "@/services/assessmentService";
import { getLivelihoodPathways, getPathwayById } from "@/services/pathwayService";
import { extractSkillsFromAssessment } from "@/services/skillNormalizationService";
import {
  loadUserSkills,
  saveUserSkills,
  updateSkillConfirmation,
} from "@/services/skillPersistenceService";
import {
  analyzeSkillGaps,
  saveSkillGapAnalysis,
} from "@/services/skillGapService";
import { SkillGapAnalysisView } from "@/components/skills/SkillGapAnalysisView";
import type { MappedSkillRecord } from "@/types/skills";
import type { SkillGapAnalysisResult } from "@/types/skillGaps";

export function SkillGapsPage() {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [pathways] = useState(() => getLivelihoodPathways());
  const [selectedPathwayId, setSelectedPathwayId] = useState<string>(
    pathways[0]?.pathway_id || "pw-agri-01"
  );
  const [userSkills, setUserSkills] = useState<MappedSkillRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  // Load user skills from Module 7
  useEffect(() => {
    if (!user) return;
    let isMounted = true;

    (async () => {
      setIsLoading(true);
      try {
        const res = await loadUserSkills(user.id);
        let loaded = res.skills || [];

        // If no skills found, attempt to extract from assessment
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

  const currentPathway = getPathwayById(selectedPathwayId) || pathways[0];

  // Perform real-time skill-gap analysis
  const analysisResult: SkillGapAnalysisResult = analyzeSkillGaps({
    userId: user.id,
    pathway: currentPathway,
    userSkills,
    language,
  });

  // Automatically persist analysis in background when pathway or skills change
  useEffect(() => {
    if (user && analysisResult && !analysisResult.error) {
      void saveSkillGapAnalysis(user.id, analysisResult);
    }
  }, [user, selectedPathwayId, userSkills.length]);

  const handleConfirmSkill = async (skillId: string) => {
    if (!user || isUpdating) return;
    setIsUpdating(true);
    try {
      const res = await updateSkillConfirmation(user.id, skillId, "confirmed");
      if (res.ok && res.updatedSkill) {
        setUserSkills((prev) =>
          prev.map((s) => (s.skill_id === skillId ? res.updatedSkill! : s))
        );
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRejectSkill = async (skillId: string) => {
    if (!user || isUpdating) return;
    setIsUpdating(true);
    try {
      const res = await updateSkillConfirmation(user.id, skillId, "rejected");
      if (res.ok) {
        setUserSkills((prev) => prev.filter((s) => s.skill_id !== skillId));
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10 space-y-8">
      {/* Page Header */}
      <header>
        <p className="text-sm font-semibold text-accent">{t("dashboard.welcomeUser")}</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("gaps.title")}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{t("gaps.subtitle")}</p>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="size-8 animate-spin mb-3 text-primary" />
          <p className="text-sm">Analyzing skill gaps against target pathways...</p>
        </div>
      ) : userSkills.length === 0 ? (
        /* Empty State if user has zero skills in profile */
        <Card className="rounded-xl p-8 sm:p-12 text-center" as="section">
          <div className="mx-auto max-w-md space-y-4">
            <span className="grid size-14 mx-auto place-items-center rounded-xl bg-primary/10 text-primary">
              <Target className="size-7" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-semibold text-foreground">{t("gaps.empty")}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t("gaps.noUserSkills")}
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <ButtonLink to="/assessment">
                <ClipboardList className="size-4" aria-hidden="true" />
                {t("dashboard.startAssessment")}
              </ButtonLink>
              <ButtonLink to="/profile" variant="secondary">
                {t("profile.title")}
              </ButtonLink>
            </div>
          </div>
        </Card>
      ) : (
        /* Active Skill Gap View */
        <SkillGapAnalysisView
          analysis={analysisResult}
          pathways={pathways}
          selectedPathwayId={selectedPathwayId}
          onSelectPathway={setSelectedPathwayId}
          onConfirmSkill={handleConfirmSkill}
          onRejectSkill={handleRejectSkill}
          isUpdating={isUpdating}
        />
      )}
    </div>
=======
import { StudentLayout } from "@/components/student/StudentLayout";
import { EmptyStudentPage } from "./EmptyStudentPage";
import { getSkillGaps, type SkillGap } from "@/services/skillGapService";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";

export function SkillGaps() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [gaps, setGaps] = useState<SkillGap[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      getSkillGaps(user.id).then(data => {
        setGaps(data);
        setLoading(false);
      });
    }
  }, [user]);

  if (loading) return <StudentLayout><div className="p-10 text-center text-muted-foreground">{t("skillgaps.calculating") || "Calculating your skill gaps..."}</div></StudentLayout>;

  if (gaps.length === 0) return <EmptyStudentPage type="skill-gaps" />;

  return (
    <StudentLayout>
      <div className="mx-auto max-w-5xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold sm:text-4xl">{t("skillgaps.title") || "Skill Gaps"}</h1>
        </header>

        <div className="grid gap-6">
          {gaps.map((gap, idx) => (
            <Card key={idx} className="p-6">
              <h2 className="text-xl font-bold mb-4">{gap.pathway}</h2>
              <div className="mb-4">
                <div className="flex justify-between mb-1 text-sm">
                  <span>Skill Coverage</span>
                  <span>{gap.coverage_percentage}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: `${gap.coverage_percentage}%` }}></div>
                </div>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-primary mb-2">Matched</h3>
                  <div className="flex flex-wrap gap-2">
                    {gap.matched_skills.map(s => <span key={s} className="px-2 py-1 bg-primary/10 text-primary text-sm rounded">{s}</span>)}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-destructive mb-2">Missing</h3>
                  <div className="flex flex-wrap gap-2">
                    {gap.missing_skills.map(s => <span key={s} className="px-2 py-1 bg-destructive/10 text-destructive text-sm rounded">{s}</span>)}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </StudentLayout>
>>>>>>> Stashed changes
  );
}
