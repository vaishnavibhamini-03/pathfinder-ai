/**
 * LIFEPath AI — Learning Path Progress Bar Component (Module 11)
 *
 * Displays a visual progress bar and metric counters for the learner's
 * personalized vocational roadmap with instant recalculation.
 */

import { CheckCircle2, Clock, PlayCircle, Circle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { LearningPathSummary } from "@/types/learningPath";
import { cn } from "@/lib/utils";

interface LearningPathProgressBarProps {
  summary: LearningPathSummary;
  className?: string;
}

export function LearningPathProgressBar({
  summary,
  className,
}: LearningPathProgressBarProps) {
  const { t, language } = useLanguage();
  const isTe = language === "te";

  const {
    total_steps,
    completed_steps,
    in_progress_steps,
    not_started_steps,
    progress_percentage,
    estimated_total_hours,
  } = summary;

  return (
    <div
      className={cn(
        "rounded-xl border border-border/70 bg-card p-5 sm:p-6 shadow-sm",
        className
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
            <CheckCircle2 className="size-5 text-primary" />
            {t("learning.progress.title")}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {completed_steps} / {total_steps} {t("learning.progress.stepsCompleted")} (
            {progress_percentage}% {t("learning.progress.percent")})
          </p>
        </div>

        {/* Estimated Total Study Time Badge */}
        {estimated_total_hours > 0 && (
          <div className="flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-full bg-muted/60 text-xs text-muted-foreground border border-border/50">
            <Clock className="size-3.5 text-primary" />
            <span>
              ~{estimated_total_hours} {isTe ? "గంటలు మొత్తం అంచనా సమయం" : "hours total estimated study time"}
            </span>
          </div>
        )}
      </div>

      {/* Visual Progress Bar */}
      <div className="mt-4 relative h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full transition-all duration-500 ease-out",
            progress_percentage === 100
              ? "bg-emerald-500"
              : progress_percentage >= 50
              ? "bg-primary"
              : "bg-amber-500"
          )}
          style={{ width: `${Math.min(Math.max(progress_percentage, 0), 100)}%` }}
          role="progressbar"
          aria-valuenow={progress_percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t("learning.progress.title")}
        />
      </div>

      {/* Status Counters */}
      <div className="mt-4 grid grid-cols-3 gap-2 pt-2 border-t border-border/50 text-center">
        {/* Completed */}
        <div className="rounded-lg bg-emerald-500/10 p-2 border border-emerald-500/20">
          <div className="flex items-center justify-center gap-1 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="size-3.5" />
            <span className="text-sm font-bold">{completed_steps}</span>
          </div>
          <p className="text-[11px] font-medium text-emerald-800 dark:text-emerald-200 mt-0.5">
            {t("learning.status.completed")}
          </p>
        </div>

        {/* In Progress */}
        <div className="rounded-lg bg-blue-500/10 p-2 border border-blue-500/20">
          <div className="flex items-center justify-center gap-1 text-blue-700 dark:text-blue-300">
            <PlayCircle className="size-3.5" />
            <span className="text-sm font-bold">{in_progress_steps}</span>
          </div>
          <p className="text-[11px] font-medium text-blue-800 dark:text-blue-200 mt-0.5">
            {t("learning.status.in_progress")}
          </p>
        </div>

        {/* Not Started */}
        <div className="rounded-lg bg-muted/60 p-2 border border-border/60">
          <div className="flex items-center justify-center gap-1 text-muted-foreground">
            <Circle className="size-3.5" />
            <span className="text-sm font-bold">{not_started_steps}</span>
          </div>
          <p className="text-[11px] font-medium text-muted-foreground mt-0.5">
            {t("learning.status.not_started")}
          </p>
        </div>
      </div>
    </div>
  );
}
