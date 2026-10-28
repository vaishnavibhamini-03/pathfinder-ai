/**
 * LIFEPath AI — Learning Step Card Component (Module 11)
 *
 * Renders a single sequenced vocational learning step with:
 * - Stage badge and sequence numbering
 * - Learning objective and targeted skill
 * - Plain language explanation and practical activity
 * - Explicit 'why included' rationale linking to user gaps/profile
 * - Estimated duration (clearly identified as estimate)
 * - Verified external resource link (only when real URL exists)
 * - Status toggle (Not Started / In Progress / Completed) with immediate callback
 */

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Wrench,
  AlertCircle,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import type { LearningStep, LearningStepStatus } from "@/types/learningPath";
import { cn } from "@/lib/utils";

interface LearningStepCardProps {
  step: LearningStep;
  onStatusChange: (stepId: string, status: LearningStepStatus) => void;
  isUpdating?: boolean;
}

export function LearningStepCard({
  step,
  onStatusChange,
  isUpdating = false,
}: LearningStepCardProps) {
  const { t, language } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(true);

  const isTe = language === "te";
  const title = isTe ? step.title_te : step.title;
  const objective = isTe ? step.learning_objective_te : step.learning_objective;
  const skillName = isTe ? step.skill_name_te : step.skill_name;
  const explanation = isTe ? step.explanation_te : step.explanation;
  const practiceTask = isTe ? step.practice_task_te : step.practice_task;
  const whyIncluded = isTe ? step.why_included_te : step.why_included;
  const duration = isTe ? step.estimated_duration_te : step.estimated_duration;

  // Stage display badge config
  const stageConfig = {
    foundational: {
      label: t("learning.stage.foundational"),
      color: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30",
      icon: BookOpen,
    },
    skill_building: {
      label: t("learning.stage.skill_building"),
      color: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30",
      icon: Target,
    },
    guided_practice: {
      label: t("learning.stage.guided_practice"),
      color: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
      icon: Wrench,
    },
    practical_application: {
      label: t("learning.stage.practical_application"),
      color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
      icon: Sparkles,
    },
    readiness_assessment: {
      label: t("learning.stage.readiness_assessment"),
      color: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30",
      icon: ShieldCheck,
    },
  }[step.stage];

  const StageIcon = stageConfig.icon;

  const handleNextStatus = () => {
    if (step.status === "not_started") {
      onStatusChange(step.step_id, "in_progress");
    } else if (step.status === "in_progress") {
      onStatusChange(step.step_id, "completed");
    } else {
      onStatusChange(step.step_id, "not_started");
    }
  };

  return (
    <Card
      className={cn(
        "rounded-xl p-5 sm:p-6 transition-all border",
        step.status === "completed"
          ? "border-emerald-500/40 bg-emerald-500/[0.02]"
          : step.status === "in_progress"
          ? "border-blue-500/40 bg-blue-500/[0.01]"
          : "border-border hover:border-primary/40"
      )}
      as="article"
    >
      {/* Top Header: Step Number, Stage Badge, Duration, and Status Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Step Sequence Badge */}
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {step.sequence_order}
          </span>

          {/* Stage Badge */}
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border",
              stageConfig.color
            )}
          >
            <StageIcon className="size-3" />
            {stageConfig.label}
          </span>

          {/* Estimated Duration (explicitly identified as estimate) */}
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md border border-border/50">
            <Clock className="size-3 text-muted-foreground" />
            <span>{duration}</span>
          </span>
        </div>

        {/* Status Toggle Action Button */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            disabled={isUpdating}
            onClick={handleNextStatus}
            className={cn(
              "h-8 px-3 text-xs font-medium transition-colors",
              step.status === "completed" &&
                "bg-emerald-600 hover:bg-emerald-700 text-white",
              step.status === "in_progress" &&
                "bg-blue-600 hover:bg-blue-700 text-white",
              step.status === "not_started" &&
                "bg-secondary hover:bg-secondary/80 text-secondary-foreground"
            )}
            title={
              step.status === "not_started"
                ? t("learning.action.start")
                : step.status === "in_progress"
                ? t("learning.action.markComplete")
                : t("learning.action.reset")
            }
          >
            {step.status === "completed" ? (
              <>
                <CheckCircle2 className="size-3.5 mr-1.5 fill-current text-white" />
                <span>{t("learning.status.completed")}</span>
              </>
            ) : step.status === "in_progress" ? (
              <>
                <Play className="size-3.5 mr-1.5 fill-current text-white" />
                <span>{t("learning.status.in_progress")}</span>
              </>
            ) : (
              <>
                <RotateCcw className="size-3 mr-1.5" />
                <span>{t("learning.action.start")}</span>
              </>
            )}
          </Button>

          {/* Expand/Collapse Toggle */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-muted-foreground hover:text-foreground rounded transition-colors"
            aria-label={isExpanded ? "Collapse step details" : "Expand step details"}
          >
            {isExpanded ? (
              <ChevronUp className="size-4" />
            ) : (
              <ChevronDown className="size-4" />
            )}
          </button>
        </div>
      </div>

      {/* Title & Skill Addressed */}
      <div className="mt-3.5">
        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
          {title}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">
            {t("learning.section.skillAddressed")}:
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary/10 text-primary font-medium text-xs">
            <Target className="size-3" />
            {skillName}
          </span>
        </div>
      </div>

      {/* Expandable Content Sections */}
      {isExpanded && (
        <div className="mt-4 space-y-3.5 text-xs sm:text-sm animate-in fade-in duration-200">
          {/* Learning Objective */}
          <div className="rounded-lg bg-muted/40 p-3 border border-border/60">
            <p className="font-semibold text-foreground uppercase tracking-wide text-[11px] mb-1">
              {t("learning.section.objective")}
            </p>
            <p className="text-muted-foreground leading-relaxed">{objective}</p>
          </div>

          {/* Short, Simple Explanation */}
          <div>
            <p className="font-semibold text-foreground uppercase tracking-wide text-[11px] mb-1">
              {t("learning.section.explanation")}
            </p>
            <p className="text-muted-foreground leading-relaxed">{explanation}</p>
          </div>

          {/* Recommended Practice Task */}
          <div className="rounded-lg bg-amber-500/[0.04] p-3.5 border border-amber-500/25">
            <p className="font-semibold text-amber-900 dark:text-amber-200 uppercase tracking-wide text-[11px] flex items-center gap-1.5 mb-1.5">
              <Wrench className="size-3.5 text-amber-600 dark:text-amber-400" />
              {t("learning.section.activity")}
            </p>
            <p className="text-foreground/90 leading-relaxed font-medium">
              {practiceTask}
            </p>
          </div>

          {/* Why Included (Explaining connection to user gaps & pathway) */}
          <div className="rounded-lg bg-primary/[0.03] p-3 border border-primary/20">
            <p className="font-semibold text-primary uppercase tracking-wide text-[11px] flex items-center gap-1.5 mb-1">
              <Sparkles className="size-3.5" />
              {t("learning.section.whyIncluded")}
            </p>
            <p className="text-muted-foreground leading-relaxed">{whyIncluded}</p>
          </div>

          {/* Readiness Assessment Specific Non-Certification Advisory */}
          {step.stage === "readiness_assessment" && (
            <div className="rounded-lg bg-rose-500/[0.05] p-3 border border-rose-500/25 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2">
              <AlertCircle className="size-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {t("learning.disclaimer")}
              </p>
            </div>
          )}

          {/* Verified External Resource (Only rendered when real, verified URL is available) */}
          {step.resource?.url && (
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 text-xs">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <BookOpen className="size-3.5 text-primary" />
                <span>
                  {t("learning.section.resource")}:{" "}
                  <strong className="text-foreground">
                    {isTe && step.resource.title_te
                      ? step.resource.title_te
                      : step.resource.title}
                  </strong>
                  {step.resource.provider && ` (${step.resource.provider})`}
                </span>
              </div>

              <a
                href={step.resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
              >
                <span>{isTe ? "వనరును సందర్శించండి" : "Visit Portal"}</span>
                <ExternalLink className="size-3" />
              </a>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
