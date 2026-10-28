/**
 * LIFEPath AI — Learning Path View Component (Module 11)
 *
 * Primary interactive view for the personalized learning path feature.
 * Integrates:
 * - Pathway selector & overview
 * - Progress indicator with instant recalculation
 * - Filter controls (All, Incomplete, Completed)
 * - Incomplete profile state guidance
 * - Non-certification educational disclaimers
 * - Step cards list with status transitions
 */

import { useEffect, useState } from "react";
import {
  Compass,
  AlertCircle,
  Sparkles,
  Target,
  RefreshCw,
  BookOpen,
  Filter,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import {
  loadUserLearningPath,
  updateLearningStepStatus,
} from "@/services/learningPathService";
import { LearningPathProgressBar } from "./LearningPathProgressBar";
import { LearningStepCard } from "./LearningStepCard";
import type { LivelihoodPathway } from "@/types/skillGaps";
import type { MappedSkillRecord } from "@/types/skills";
import type {
  LearningStepStatus,
  PersonalizedLearningPath,
} from "@/types/learningPath";
import { cn } from "@/lib/utils";

interface LearningPathViewProps {
  userId: string;
  userSkills: MappedSkillRecord[];
  allPathways: LivelihoodPathway[];
  selectedPathway: LivelihoodPathway;
  onSelectPathway: (pathwayId: string) => void;
}

export function LearningPathView({
  userId,
  userSkills,
  allPathways,
  selectedPathway,
  onSelectPathway,
}: LearningPathViewProps) {
  const { t, language } = useLanguage();
  const isTe = language === "te";

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [learningPath, setLearningPath] = useState<PersonalizedLearningPath | null>(null);
  const [activeFilter, setActiveFilter] = useState<"all" | "incompleted" | "completed">("all");
  const [isUpdatingStepId, setIsUpdatingStepId] = useState<string | null>(null);

  // Fetch or generate the learning path whenever pathway, skills, or language changes
  const fetchLearningPath = async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const result = await loadUserLearningPath({
        userId,
        pathway: selectedPathway,
        userSkills,
        language,
      });
      setLearningPath(result);
    } catch (err: any) {
      setLoadError(err.message || "Failed to generate learning path");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLearningPath();
  }, [userId, selectedPathway.pathway_id, userSkills.length, language]);

  // Handle status update
  const handleStatusChange = async (stepId: string, newStatus: LearningStepStatus) => {
    if (!learningPath) return;

    setIsUpdatingStepId(stepId);

    // Optimistically update UI
    const updatedSteps = learningPath.steps.map((step) => {
      if (step.step_id === stepId) {
        return {
          ...step,
          status: newStatus,
          completed_at: newStatus === "completed" ? new Date().toISOString() : undefined,
        };
      }
      return step;
    });

    const totalSteps = updatedSteps.length;
    const completedSteps = updatedSteps.filter((s) => s.status === "completed").length;
    const inProgressSteps = updatedSteps.filter((s) => s.status === "in_progress").length;
    const notStartedSteps = updatedSteps.filter((s) => s.status === "not_started").length;
    const progressPercentage =
      totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

    const updatedSummary = {
      ...learningPath.summary,
      total_steps: totalSteps,
      completed_steps: completedSteps,
      in_progress_steps: inProgressSteps,
      not_started_steps: notStartedSteps,
      progress_percentage: progressPercentage,
    };

    setLearningPath({
      ...learningPath,
      steps: updatedSteps,
      summary: updatedSummary,
    });

    try {
      await updateLearningStepStatus({
        userId,
        pathwayId: selectedPathway.pathway_id,
        stepId,
        status: newStatus,
      });
    } finally {
      setIsUpdatingStepId(null);
    }
  };

  const hasIncompleteProfile = userSkills.length === 0;

  // Filter steps according to active filter
  const displayedSteps = (learningPath?.steps || []).filter((step) => {
    if (activeFilter === "incompleted") {
      return step.status !== "completed";
    }
    if (activeFilter === "completed") {
      return step.status === "completed";
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Pathway Switcher and Overview Card */}
      <Card className="rounded-xl border border-border/80 p-5 sm:p-6 bg-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label
              htmlFor="pathway-select-lp"
              className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5"
            >
              {t("learning.pathway")}
            </label>
            <div className="flex items-center gap-2">
              <select
                id="pathway-select-lp"
                value={selectedPathway.pathway_id}
                onChange={(e) => onSelectPathway(e.target.value)}
                className="w-full max-w-md rounded-lg border border-input bg-background px-3 py-2 text-sm font-medium text-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {allPathways.map((pw) => (
                  <option key={pw.pathway_id} value={pw.pathway_id}>
                    {isTe ? pw.title_te : pw.title} ({isTe ? pw.sector_te : pw.sector})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ButtonLink
              to={`/skill-gaps?pathway=${selectedPathway.pathway_id}`}
              variant="secondary"
              size="sm"
            >
              <Target className="size-3.5 mr-1.5" />
              <span>{t("recommendations.action.viewGaps")}</span>
            </ButtonLink>
          </div>
        </div>

        {/* Pathway Briefing */}
        <div className="mt-4 pt-3.5 border-t border-border/60">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {isTe ? selectedPathway.description_te : selectedPathway.description}
          </p>
        </div>
      </Card>

      {/* Incomplete Profile Callout Banner */}
      {hasIncompleteProfile && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.04] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                {t("learning.incomplete.title")}
              </h3>
              <p className="mt-1 text-xs text-amber-800 dark:text-amber-300 leading-relaxed max-w-xl">
                {t("learning.incomplete.text")}
              </p>
            </div>
          </div>
          <ButtonLink to="/assessment" size="sm" className="shrink-0 bg-amber-600 hover:bg-amber-700 text-white">
            <Sparkles className="size-3.5 mr-1.5" />
            <span>{t("learning.incomplete.action")}</span>
          </ButtonLink>
        </div>
      )}

      {/* Non-Certification Notice Banner */}
      <div className="rounded-xl border border-primary/20 bg-primary/[0.02] p-4 flex items-start gap-3 text-xs text-muted-foreground">
        <ShieldCheck className="size-5 text-primary shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-foreground">
            {isTe ? "శ్రద్ధ వహించండి: " : "Educational Notice: "}
          </strong>
          {t("learning.disclaimer")}
        </p>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-primary mb-3" />
          <p className="text-sm">
            {isTe
              ? "మీ వ్యక్తిగత అభ్యాస మార్గాన్ని రూపొందిస్తున్నాము..."
              : "Generating your personalized learning path..."}
          </p>
        </div>
      ) : loadError ? (
        /* Error State with Retry */
        <Card className="rounded-xl border-destructive/30 p-8 text-center bg-destructive/5 space-y-4">
          <AlertCircle className="size-8 text-destructive mx-auto" />
          <div>
            <h3 className="text-base font-semibold text-foreground">
              {t("learning.error.title")}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
              {t("learning.error.text")} ({loadError})
            </p>
          </div>
          <Button onClick={fetchLearningPath} variant="secondary" size="sm">
            <RefreshCw className="size-3.5 mr-1.5" />
            <span>{t("learning.error.retry")}</span>
          </Button>
        </Card>
      ) : learningPath ? (
        <>
          {/* Progress Indicator */}
          <LearningPathProgressBar summary={learningPath.summary} />

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-1.5 rounded-lg bg-muted/60 p-1 border border-border/60">
              <Button
                type="button"
                variant={activeFilter === "all" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveFilter("all")}
                className="h-7 text-xs px-2.5 font-medium"
              >
                {t("learning.filter.all")} ({learningPath.steps.length})
              </Button>

              <Button
                type="button"
                variant={activeFilter === "incompleted" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveFilter("incompleted")}
                className="h-7 text-xs px-2.5 font-medium"
              >
                {t("learning.filter.incompleted")} (
                {learningPath.summary.not_started_steps +
                  learningPath.summary.in_progress_steps}
                )
              </Button>

              <Button
                type="button"
                variant={activeFilter === "completed" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveFilter("completed")}
                className="h-7 text-xs px-2.5 font-medium"
              >
                {t("learning.filter.completed")} ({learningPath.summary.completed_steps})
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              {t("learning.section.durationEstimateNotice")}
            </p>
          </div>

          {/* Steps List */}
          {displayedSteps.length > 0 ? (
            <div className="space-y-4">
              {displayedSteps.map((step) => (
                <LearningStepCard
                  key={step.step_id}
                  step={step}
                  onStatusChange={handleStatusChange}
                  isUpdating={isUpdatingStepId === step.step_id}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border/70 p-8 text-center text-muted-foreground bg-card">
              <CheckCircle2 className="size-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground">
                {activeFilter === "incompleted"
                  ? isTe
                    ? "అభినందనలు! మీరు అన్ని అభ్యాస అడుగులను పూర్తి చేసారు!"
                    : "Congratulations! You have completed all steps in this learning path!"
                  : isTe
                  ? "ఈ విభాగంలో అడుగులు లేవు."
                  : "No steps match this filter."}
              </p>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
