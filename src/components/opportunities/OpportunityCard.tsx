/**
 * LIFEPath AI — Opportunity Card Component (Module 12)
 *
 * Renders an opportunity record with verified source metadata, category badge,
 * location, eligibility, stipend/salary, last-checked timestamp, relevance rationale,
 * bookmark toggle, and verified official destination link.
 */

import {
  ExternalLink,
  MapPin,
  Calendar,
  CheckCircle2,
  DollarSign,
  Briefcase,
  GraduationCap,
  BookOpen,
  Rocket,
  Sprout,
  Landmark,
  Building2,
  Bookmark,
  Info,
  ShieldCheck,
  Search,
} from "lucide-react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { useLanguage } from "@/context/LanguageContext";
import type { OpportunityItem, OpportunityCategory } from "@/types/opportunities";
import { cn } from "@/lib/utils";

interface OpportunityCardProps {
  opportunity: OpportunityItem;
  isBookmarked: boolean;
  onToggleBookmark: (opportunityId: string) => void;
}

export function OpportunityCard({
  opportunity,
  isBookmarked,
  onToggleBookmark,
}: OpportunityCardProps) {
  const { t, language } = useLanguage();
  const isTe = language === "te";

  const title = isTe ? opportunity.title_te : opportunity.title;
  const provider = isTe ? opportunity.provider_te : opportunity.provider;
  const sector = isTe ? opportunity.sector_te : opportunity.sector;
  const location = isTe ? opportunity.location_display_te : opportunity.location_display;
  const description = isTe ? opportunity.description_te : opportunity.description;
  const eligibility = isTe ? opportunity.eligibility_te : opportunity.eligibility;
  const stipend = isTe ? opportunity.stipend_or_salary_te : opportunity.stipend_or_salary;
  const guidance = isTe ? opportunity.portal_search_guidance_te : opportunity.portal_search_guidance;
  const relevanceReason = isTe ? opportunity.relevance_reason_te : opportunity.relevance_reason;

  // Category Icon & Label mapping
  const categoryConfig: Record<
    OpportunityCategory,
    { label: string; icon: typeof Briefcase; color: string }
  > = {
    jobs: {
      label: t("opportunities.cat.jobs"),
      icon: Briefcase,
      color: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
    },
    apprenticeships: {
      label: t("opportunities.cat.apprenticeships"),
      icon: GraduationCap,
      color: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
    },
    training_centres: {
      label: t("opportunities.cat.training_centres"),
      icon: BookOpen,
      color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    },
    entrepreneurship: {
      label: t("opportunities.cat.entrepreneurship"),
      icon: Rocket,
      color: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
    },
    agriculture_traditional: {
      label: t("opportunities.cat.agriculture_traditional"),
      icon: Sprout,
      color: "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20",
    },
    government_schemes: {
      label: t("opportunities.cat.government_schemes"),
      icon: Landmark,
      color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20",
    },
    career_centres: {
      label: t("opportunities.cat.career_centres"),
      icon: Building2,
      color: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
    },
  };

  const cat = categoryConfig[opportunity.category] || categoryConfig.jobs;
  const CategoryIcon = cat.icon;

  const verificationBadge = {
    verified_programme: {
      label: isTe ? "అధికారిక పథకం / కార్యక్రమం" : "Verified Official Programme",
      icon: ShieldCheck,
      classes: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    },
    portal_search: {
      label: isTe ? "అధికారిక పోర్టల్ శోధన లింక్" : "Official Portal Search Target",
      icon: Search,
      classes: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/30",
    },
    career_centre: {
      label: isTe ? "భౌతిక కెరీర్ కేంద్రం" : "Physical Model Career Centre",
      icon: Building2,
      classes: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30",
    },
  }[opportunity.verification_type];

  const VerifIcon = verificationBadge.icon;

  return (
    <Card
      as="article"
      className="flex flex-col justify-between rounded-xl border border-border p-5 sm:p-6 transition-all hover:border-accent/40 hover:shadow-md"
    >
      <div className="space-y-4">
        {/* Top Badges & Bookmark Action */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                cat.color
              )}
            >
              <CategoryIcon className="size-3.5" aria-hidden="true" />
              {cat.label}
            </span>

            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                verificationBadge.classes
              )}
            >
              <VerifIcon className="size-3" aria-hidden="true" />
              {verificationBadge.label}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleBookmark(opportunity.id)}
            aria-label={
              isBookmarked
                ? t("opportunities.bookmark.remove")
                : t("opportunities.bookmark.save")
            }
            title={
              isBookmarked
                ? t("opportunities.bookmark.remove")
                : t("opportunities.bookmark.save")
            }
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-lg border transition-colors",
              isBookmarked
                ? "border-accent bg-accent/15 text-accent"
                : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Bookmark
              className={cn("size-4", isBookmarked && "fill-current")}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Title & Provider */}
        <div>
          <h3 className="text-lg font-semibold text-foreground leading-snug sm:text-xl">
            {title}
          </h3>
          <p className="mt-1 text-xs sm:text-sm font-medium text-muted-foreground">
            {provider}
          </p>
        </div>

        {/* Location & Sector */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
            <span>{location}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 border-l border-border pl-4">
            <span className="font-medium text-foreground">{t("opportunities.field.sector")}:</span>
            <span>{sector}</span>
          </span>
        </div>

        {/* Description */}
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>

        {/* Details List (Stipend, Eligibility, Deadline) */}
        {(stipend || eligibility || opportunity.deadline) && (
          <div className="rounded-lg bg-muted/60 p-3 text-xs sm:text-sm space-y-1.5">
            {stipend && (
              <div className="flex items-start gap-2">
                <span className="font-semibold text-foreground shrink-0">
                  {t("opportunities.field.stipend")}:
                </span>
                <span className="text-accent font-medium">{stipend}</span>
              </div>
            )}
            {eligibility && (
              <div className="flex items-start gap-2">
                <span className="font-semibold text-foreground shrink-0">
                  {t("opportunities.field.eligibility")}:
                </span>
                <span>{eligibility}</span>
              </div>
            )}
            {opportunity.deadline && (
              <div className="flex items-start gap-2">
                <span className="font-semibold text-foreground shrink-0">
                  {t("opportunities.field.deadline")}:
                </span>
                <span>{isTe ? opportunity.deadline_te : opportunity.deadline}</span>
              </div>
            )}
          </div>
        )}

        {/* Portal Search Guidance */}
        {guidance && (
          <div className="flex items-start gap-2 rounded-lg border border-sky-500/20 bg-sky-500/10 p-3 text-xs text-sky-900 dark:text-sky-200">
            <Info className="size-4 shrink-0 text-sky-600 dark:text-sky-400 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold">
                {isTe ? "పోర్టల్ శోధన సూచన: " : "Portal Search Guidance: "}
              </span>
              <span>{guidance}</span>
            </div>
          </div>
        )}

        {/* Personalized Rationale */}
        {relevanceReason && (
          <div className="flex items-start gap-2 rounded-lg border border-border bg-card p-3 text-xs text-muted-foreground">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-500 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold text-foreground">
                {isTe ? "ఈ అవకాశం ఎందుకు సరిపోతుంది: " : "Why Relevant: "}
              </span>
              <span>{relevanceReason}</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer: Verification Source & External Action */}
      <div className="mt-6 border-t border-border pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-[11px] text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">{t("opportunities.field.source")}: </span>
            {opportunity.source_name}
          </p>
          <p className="mt-0.5">
            {t("opportunities.field.lastChecked")}: {opportunity.last_checked}
          </p>
        </div>

        <a
          href={opportunity.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span>{t("opportunities.action.openPortal")}</span>
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      </div>
    </Card>
  );
}
