import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Filter,
  HelpCircle,
  Info,
  Layers,
  ListOrdered,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
  X,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/translations";
import type {
  LivelihoodPathway,
  SkillGapAnalysisResult,
  SkillGapItem,
  SkillGapStatus,
} from "@/types/skillGaps";
import { cn } from "@/lib/utils";

interface SkillGapAnalysisViewProps {
  analysis: SkillGapAnalysisResult;
  pathways: LivelihoodPathway[];
  selectedPathwayId: string;
  onSelectPathway: (pathwayId: string) => void;
  onConfirmSkill?: (skillId: string) => Promise<void> | void;
  onRejectSkill?: (skillId: string) => Promise<void> | void;
  isUpdating?: boolean;
}

export function SkillGapAnalysisView({
  analysis,
  pathways,
  selectedPathwayId,
  onSelectPathway,
  onConfirmSkill,
  onRejectSkill,
  isUpdating = false,
}: SkillGapAnalysisViewProps) {
  const { t, language } = useLanguage();
  const [filter, setFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"analysis" | "priorities">("analysis");

  const isTe = language === "te";
  const { summary, items, recommended_priorities } = analysis;

  // Filter skills
  const filteredItems = items.filter((item) => {
    if (filter === "missing") return item.requirement_type === "mandatory" && item.status === "not_demonstrated";
    if (filter === "needsConfirmation") return item.status === "needs_confirmation";
    if (filter === "demonstrated") return item.status === "demonstrated";
    if (filter === "optional") return item.requirement_type === "optional";
    return true;
  });

  const readinessPercentage = summary.readiness_percentage;

  // Render status badge with icon (accessible, not color alone)
  const renderStatusBadge = (item: SkillGapItem) => {
    if (item.status === "demonstrated") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-2.5 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300 border border-teal-500/20">
          <CheckCircle2 className="size-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
          <span>{isTe ? item.status_label_te : item.status_label}</span>
        </span>
      );
    }
    if (item.status === "needs_confirmation") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300 border border-amber-500/20 animate-pulse">
          <HelpCircle className="size-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span>{isTe ? item.status_label_te : item.status_label}</span>
        </span>
      );
    }
    if (item.status === "partially_demonstrated") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 border border-blue-500/20">
          <Sparkles className="size-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>{isTe ? item.status_label_te : item.status_label}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300 border border-rose-500/20">
        <Target className="size-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
        <span>{isTe ? item.status_label_te : item.status_label}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Pathway Selector Card */}
      <Card className="rounded-xl p-5 sm:p-6" as="section">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <Compass className="size-4" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-semibold text-foreground">
                {t("gaps.selectPathway")}
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              {t("gaps.pathwaySelectorHint")}
            </p>
          </div>

          <div className="w-full sm:w-80">
            <label htmlFor="pathway-dropdown" className="sr-only">
              {t("gaps.selectPathway")}
            </label>
            <select
              id="pathway-dropdown"
              value={selectedPathwayId}
              onChange={(e) => onSelectPathway(e.target.value)}
              className="w-full rounded-lg bg-background px-3.5 py-2.5 text-sm font-medium text-foreground ring-1 ring-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {pathways.map((p) => (
                <option key={p.pathway_id} value={p.pathway_id}>
                  {isTe ? p.title_te : p.title} ({isTe ? p.sector_te : p.sector})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Pathway Description */}
        <div className="mt-4 pt-4 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-muted-foreground">
          <p className="leading-relaxed">
            <strong className="text-foreground font-semibold mr-1.5">
              {isTe ? analysis.pathway_title_te : analysis.pathway_title}:
            </strong>
            {pathways.find((p) => p.pathway_id === selectedPathwayId)
              ? isTe
                ? pathways.find((p) => p.pathway_id === selectedPathwayId)?.description_te
                : pathways.find((p) => p.pathway_id === selectedPathwayId)?.description
              : ""}
          </p>
          <span className="shrink-0 inline-flex items-center gap-1 text-[11px] text-muted-foreground/80 bg-muted px-2 py-0.5 rounded">
            <Info className="size-3" />
            {t("gaps.demoNotice")}
          </span>
        </div>
      </Card>

      {/* 2. Readiness Overview & Metrics Card */}
      <Card className="rounded-xl p-5 sm:p-6" as="section">
        <div className="grid gap-6 lg:grid-cols-12 items-center">
          {/* Readiness Meter */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-muted-foreground">
                {t("gaps.readinessScore")}
              </span>
              <span className="text-2xl font-bold text-foreground">
                {readinessPercentage}%
              </span>
            </div>

            {/* Accessible Progress Bar */}
            <div
              className="h-3 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={readinessPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t("gaps.readinessScore")}
            >
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  readinessPercentage === 100
                    ? "bg-teal-600"
                    : readinessPercentage >= 60
                    ? "bg-primary"
                    : readinessPercentage >= 30
                    ? "bg-amber-500"
                    : "bg-muted-foreground/50"
                )}
                style={{ width: `${readinessPercentage}%` }}
              />
            </div>

            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "size-2 rounded-full",
                  readinessPercentage === 100
                    ? "bg-teal-500"
                    : readinessPercentage >= 60
                    ? "bg-primary"
                    : readinessPercentage >= 30
                    ? "bg-amber-500"
                    : "bg-muted-foreground"
                )}
                aria-hidden="true"
              />
              <span className="text-xs font-semibold text-foreground">
                {t(`gaps.readiness.${summary.readiness_level}` as TranslationKey)}
              </span>
              <span className="text-xs text-muted-foreground">
                ({summary.mandatory_demonstrated}/{summary.mandatory_total} {t("gaps.mandatory").toLowerCase()})
              </span>
            </div>
          </div>

          {/* Quick Stat Tiles */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-lg bg-teal-500/5 border border-teal-500/20 flex flex-col justify-between">
              <span className="text-[11px] font-medium text-teal-700 dark:text-teal-300">
                {t("gaps.status.demonstrated")}
              </span>
              <div className="flex items-baseline gap-1 mt-1.5">
                <span className="text-xl font-bold text-foreground">
                  {summary.mandatory_demonstrated + summary.optional_demonstrated}
                </span>
                <span className="text-[10px] text-muted-foreground">skills</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 flex flex-col justify-between">
              <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                {t("gaps.status.needs_confirmation")}
              </span>
              <div className="flex items-baseline gap-1 mt-1.5">
                <span className="text-xl font-bold text-foreground">
                  {summary.mandatory_needs_confirmation}
                </span>
                <span className="text-[10px] text-muted-foreground">to confirm</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-rose-500/5 border border-rose-500/20 flex flex-col justify-between">
              <span className="text-[11px] font-medium text-rose-700 dark:text-rose-300">
                {t("gaps.filter.missing")}
              </span>
              <div className="flex items-baseline gap-1 mt-1.5">
                <span className="text-xl font-bold text-foreground">
                  {summary.mandatory_missing}
                </span>
                <span className="text-[10px] text-muted-foreground">needed</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-muted/60 border border-border/60 flex flex-col justify-between">
              <span className="text-[11px] font-medium text-muted-foreground">
                {t("gaps.filter.optional")}
              </span>
              <div className="flex items-baseline gap-1 mt-1.5">
                <span className="text-xl font-bold text-foreground">
                  {summary.optional_total}
                </span>
                <span className="text-[10px] text-muted-foreground">supplementary</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 3. Navigation Tabs & Filtering Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("analysis")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5",
              activeTab === "analysis"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            <Layers className="size-3.5" />
            {t("gaps.tab.summary")} ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("priorities")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5",
              activeTab === "priorities"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            <ListOrdered className="size-3.5" />
            {t("gaps.tab.priorities")} ({recommended_priorities.length})
          </button>
        </div>

        {activeTab === "analysis" && (
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter skill gap items">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                filter === "all"
                  ? "bg-foreground text-background font-semibold"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {t("gaps.filter.all")}
            </button>
            <button
              type="button"
              onClick={() => setFilter("missing")}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                filter === "missing"
                  ? "bg-rose-600 text-white font-semibold"
                  : "bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20"
              )}
            >
              {t("gaps.filter.missing")} ({summary.mandatory_missing})
            </button>
            {summary.mandatory_needs_confirmation > 0 && (
              <button
                type="button"
                onClick={() => setFilter("needsConfirmation")}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                  filter === "needsConfirmation"
                    ? "bg-amber-600 text-white font-semibold"
                    : "bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
                )}
              >
                {t("gaps.filter.needsConfirmation")} ({summary.mandatory_needs_confirmation})
              </button>
            )}
            <button
              type="button"
              onClick={() => setFilter("demonstrated")}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                filter === "demonstrated"
                  ? "bg-teal-600 text-white font-semibold"
                  : "bg-teal-500/10 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20"
              )}
            >
              {t("gaps.filter.demonstrated")} ({summary.mandatory_demonstrated + summary.optional_demonstrated})
            </button>
            <button
              type="button"
              onClick={() => setFilter("optional")}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                filter === "optional"
                  ? "bg-foreground text-background font-semibold"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {t("gaps.filter.optional")} ({summary.optional_total})
            </button>
          </div>
        )}
      </div>

      {/* 4. Tab 1: Detailed Gap Analysis Cards */}
      {activeTab === "analysis" && (
        <div className="space-y-4">
          <ul className="grid gap-3.5 sm:grid-cols-2" role="list">
            {filteredItems.map((item) => (
              <li
                key={item.skill_id}
                className={cn(
                  "rounded-xl border bg-card p-4 flex flex-col justify-between transition-all space-y-3",
                  item.status === "demonstrated" && "border-teal-500/30 bg-teal-500/[0.02]",
                  item.status === "needs_confirmation" && "border-amber-500/40 bg-amber-500/[0.03] shadow-sm",
                  item.status === "partially_demonstrated" && "border-blue-500/30 bg-blue-500/[0.02]",
                  item.status === "not_demonstrated" && "border-border/80"
                )}
              >
                <div className="space-y-2">
                  {/* Card Header: Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {renderStatusBadge(item)}

                    <span
                      className={cn(
                        "text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded",
                        item.requirement_type === "mandatory"
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {item.requirement_type === "mandatory" ? t("gaps.mandatory") : t("gaps.optional")}
                    </span>
                  </div>

                  {/* Skill Title */}
                  <div>
                    <h3 className="font-semibold text-base text-foreground">
                      {isTe ? item.canonical_name_te : item.canonical_name}
                    </h3>
                    <p className="text-xs text-muted-foreground capitalize mt-0.5">
                      {t(`skills.category.${item.category}` as TranslationKey)}
                    </p>
                  </div>

                  {/* Evidence quote if present */}
                  {item.evidence && (
                    <div className="p-2.5 rounded-lg bg-background/80 border border-border/60 text-xs">
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide block mb-0.5">
                        {t("skills.evidence")}:
                      </span>
                      <p className="text-foreground italic">"{item.evidence}"</p>
                    </div>
                  )}

                  {/* Rationale explanation */}
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {isTe ? item.reason_te : item.reason}
                  </p>
                </div>

                {/* Card Footer: Interactive actions or next steps */}
                <div className="pt-3 border-t border-border/50">
                  {item.status === "needs_confirmation" && onConfirmSkill && onRejectSkill ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                        {isTe ? "ఈ నైపుణ్యం ఉందా?" : "Do you have this skill?"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="default"
                          className="h-7 text-xs bg-teal-600 hover:bg-teal-700 text-white px-2.5"
                          disabled={isUpdating}
                          onClick={() => void onConfirmSkill(item.skill_id)}
                          title={t("gaps.action.confirm")}
                        >
                          <Check className="size-3 mr-1" />
                          {t("gaps.action.confirm")}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-muted-foreground hover:text-destructive px-2"
                          disabled={isUpdating}
                          onClick={() => void onRejectSkill(item.skill_id)}
                          title={t("gaps.action.markGap")}
                        >
                          <X className="size-3 mr-1" />
                          {t("gaps.action.markGap")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <ArrowRight className="size-3 text-primary" />
                        {isTe ? item.next_step_hint_te : item.next_step_hint}
                      </span>
                      {item.learning_priority !== "none" && (
                        <span
                          className={cn(
                            "text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0",
                            item.learning_priority === "high" && "bg-rose-500/10 text-rose-700 dark:text-rose-300",
                            item.learning_priority === "medium" && "bg-amber-500/10 text-amber-700 dark:text-amber-300",
                            item.learning_priority === "low" && "bg-muted text-muted-foreground"
                          )}
                        >
                          {t(`gaps.learningPriority.${item.learning_priority}` as TranslationKey)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {filteredItems.length === 0 && (
            <div className="text-center py-10 bg-muted/20 rounded-xl border border-dashed border-border p-6">
              <CheckCircle2 className="mx-auto size-8 text-teal-600 mb-2" />
              <p className="text-sm font-medium text-foreground">
                {isTe ? "ఈ విభాగంలో అంశాలు ఏవీ లేవు" : "No skills match this filter"}
              </p>
              <Button
                size="sm"
                variant="secondary"
                className="mt-3 text-xs"
                onClick={() => setFilter("all")}
              >
                {t("gaps.filter.all")}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* 5. Tab 2: Actionable Next Steps & Priorities */}
      {activeTab === "priorities" && (
        <div className="space-y-4">
          <Card className="rounded-xl p-5 space-y-4" as="section">
            <div>
              <h3 className="font-semibold text-base text-foreground flex items-center gap-2">
                <Target className="size-4 text-primary" />
                {t("gaps.tab.priorities")}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isTe
                  ? "ఈ మార్గంలో మీ నైపుణ్యాలను పూర్తి చేయడానికి క్రమపద్ధతిలో సిఫార్సు చేయబడిన క్రమం:"
                  : "Prioritized learning and assessment steps to achieve 100% readiness for this pathway:"}
              </p>
            </div>

            <ol className="divide-y divide-border/60" role="list">
              {recommended_priorities.map((item, idx) => (
                <li key={item.skill_id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-sm text-foreground">
                          {isTe ? item.canonical_name_te : item.canonical_name}
                        </h4>
                        <span
                          className={cn(
                            "text-[10px] font-bold px-1.5 py-0.5 rounded uppercase",
                            item.learning_priority === "high" && "bg-rose-500/10 text-rose-700 dark:text-rose-300",
                            item.learning_priority === "medium" && "bg-amber-500/10 text-amber-700 dark:text-amber-300",
                            item.learning_priority === "low" && "bg-muted text-muted-foreground"
                          )}
                        >
                          {t(`gaps.learningPriority.${item.learning_priority}` as TranslationKey)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {isTe ? item.reason_te : item.reason}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 self-end sm:self-center">
                    {item.status === "needs_confirmation" && onConfirmSkill ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-8 text-xs font-medium"
                        onClick={() => void onConfirmSkill(item.skill_id)}
                      >
                        <Check className="size-3 mr-1" />
                        {t("gaps.action.confirm")}
                      </Button>
                    ) : (
                      <span className="text-xs text-primary font-medium flex items-center gap-1">
                        {isTe ? item.next_step_hint_te : item.next_step_hint}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            {recommended_priorities.length === 0 && (
              <div className="text-center py-6 text-xs text-muted-foreground">
                <CheckCircle2 className="mx-auto size-8 text-teal-600 mb-2" />
                <p className="font-semibold text-sm text-foreground">
                  {isTe ? "అన్ని అవసరమైన నైపుణ్యాలు సిద్ధంగా ఉన్నాయి!" : "All required competencies demonstrated!"}
                </p>
                <p className="mt-1">
                  {isTe
                    ? "మీరు ఈ జీవనోపాధి మార్గాన్ని ప్రారంభించడానికి సిద్ధంగా ఉన్నారు."
                    : "You are fully qualified for this livelihood pathway."}
                </p>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* 6. Guidance Notice & CTAs */}
      <div className="p-4 rounded-xl bg-muted/40 border border-border/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-start gap-2.5 text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-primary mt-0.5" />
          <p className="leading-relaxed">
            {t("gaps.notice.needsAssessment")}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ButtonLink to="/assessment" variant="secondary" className="text-xs h-8">
            <RotateCcw className="size-3.5 mr-1" />
            {t("dashboard.assessment.title")}
          </ButtonLink>
          <ButtonLink to="/profile" variant="ghost" className="text-xs h-8">
            <BookOpen className="size-3.5 mr-1" />
            {t("profile.title")}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
