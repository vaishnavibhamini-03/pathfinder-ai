/**
 * LIFEPath AI — Opportunity Search & Filters Component (Module 12)
 *
 * Provides a responsive search interface with category tabs, location input,
 * regional location presets, pathway filter, keyword search, work type selector,
 * bookmark toggle, and clear filters action.
 */

import { Search, MapPin, X, Filter, RotateCcw, Bookmark, Briefcase, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/Button";
import { useLanguage } from "@/context/LanguageContext";
import type { OpportunityCategory, OpportunitySearchFilters, OpportunityWorkType } from "@/types/opportunities";
import type { LivelihoodPathway } from "@/types/skillGaps";
import { cn } from "@/lib/utils";

interface OpportunityFiltersProps {
  filters: OpportunitySearchFilters;
  onFilterChange: (filters: OpportunitySearchFilters) => void;
  onResetFilters: () => void;
  pathways: LivelihoodPathway[];
  totalResults: number;
  bookmarkedCount: number;
  hasLocationInProfile: boolean;
}

const REGIONAL_PRESETS = [
  "Hyderabad",
  "Visakhapatnam",
  "Vijayawada",
  "Guntur",
  "Warangal",
  "Tirupati",
];

export function OpportunityFilters({
  filters,
  onFilterChange,
  onResetFilters,
  pathways,
  totalResults,
  bookmarkedCount,
  hasLocationInProfile,
}: OpportunityFiltersProps) {
  const { t, language } = useLanguage();
  const isTe = language === "te";

  const categories: { id: OpportunityCategory | "all"; label: string }[] = [
    { id: "all", label: t("opportunities.cat.all") },
    { id: "jobs", label: t("opportunities.cat.jobs") },
    { id: "apprenticeships", label: t("opportunities.cat.apprenticeships") },
    { id: "training_centres", label: t("opportunities.cat.training_centres") },
    { id: "entrepreneurship", label: t("opportunities.cat.entrepreneurship") },
    { id: "agriculture_traditional", label: t("opportunities.cat.agriculture_traditional") },
    { id: "government_schemes", label: t("opportunities.cat.government_schemes") },
    { id: "career_centres", label: t("opportunities.cat.career_centres") },
  ];

  const workTypes: { id: OpportunityWorkType | "all"; label: string }[] = [
    { id: "all", label: t("opportunities.filter.allWorkTypes") },
    { id: "wage", label: t("opportunities.workType.wage") },
    { id: "self_employment", label: t("opportunities.workType.self") },
    { id: "apprenticeship", label: t("opportunities.workType.apprenticeship") },
    { id: "training", label: t("opportunities.workType.training") },
  ];

  const hasActiveFilters =
    filters.category !== "all" ||
    filters.pathwayId !== "all" ||
    filters.workType !== "all" ||
    Boolean(filters.locationQuery) ||
    Boolean(filters.keyword) ||
    Boolean(filters.onlyBookmarked);

  return (
    <div className="space-y-6">
      {/* Category Navigation Pills */}
      <div className="overflow-x-auto pb-1 scrollbar-none">
        <div className="flex gap-2 min-w-max" role="tablist" aria-label={t("opportunities.filter.categoryLabel")}>
          {categories.map((cat) => {
            const isSelected = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onFilterChange({ ...filters, category: cat.id })}
                className={cn(
                  "rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-card text-muted-foreground border border-border hover:bg-muted hover:text-foreground"
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Filter Bar */}
      <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Keyword Search */}
          <div className="lg:col-span-4 relative">
            <label htmlFor="opp-keyword-search" className="sr-only">
              {t("opportunities.filter.searchPlaceholder")}
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden="true" />
            <input
              id="opp-keyword-search"
              type="text"
              value={filters.keyword}
              onChange={(e) => onFilterChange({ ...filters, keyword: e.target.value })}
              placeholder={t("opportunities.filter.searchPlaceholder")}
              className="w-full rounded-lg border border-input bg-background pl-9 pr-8 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {filters.keyword && (
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, keyword: "" })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={t("common.clear")}
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Location Input */}
          <div className="lg:col-span-4 relative">
            <label htmlFor="opp-location-search" className="sr-only">
              {t("opportunities.filter.locationPlaceholder")}
            </label>
            <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-accent" aria-hidden="true" />
            <input
              id="opp-location-search"
              type="text"
              value={filters.locationQuery}
              onChange={(e) => onFilterChange({ ...filters, locationQuery: e.target.value })}
              placeholder={t("opportunities.filter.locationPlaceholder")}
              className="w-full rounded-lg border border-input bg-background pl-9 pr-8 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {filters.locationQuery && (
              <button
                type="button"
                onClick={() => onFilterChange({ ...filters, locationQuery: "" })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={t("common.clear")}
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Livelihood Pathway Dropdown */}
          <div className="lg:col-span-4">
            <label htmlFor="opp-pathway-select" className="sr-only">
              {t("opportunities.filter.pathwayPlaceholder")}
            </label>
            <select
              id="opp-pathway-select"
              value={filters.pathwayId}
              onChange={(e) => onFilterChange({ ...filters, pathwayId: e.target.value })}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">{t("opportunities.filter.allPathways")}</option>
              {pathways.map((pw) => (
                <option key={pw.pathway_id} value={pw.pathway_id}>
                  {isTe ? pw.title_te : pw.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Location Presets & Work Type Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border pt-3">
          {/* Quick Location Chips */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-muted-foreground font-medium mr-1">
              {t("opportunities.filter.presetsLabel")}:
            </span>
            {REGIONAL_PRESETS.map((preset) => {
              const isActive = filters.locationQuery.toLowerCase() === preset.toLowerCase();
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    onFilterChange({
                      ...filters,
                      locationQuery: isActive ? "" : preset,
                    })
                  }
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-medium border transition-colors",
                    isActive
                      ? "bg-accent/15 border-accent text-accent"
                      : "bg-muted/50 border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {preset}
                </button>
              );
            })}
          </div>

          {/* Right Controls: Work Type & Bookmarks */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Work Type Dropdown */}
            <select
              aria-label={t("opportunities.filter.workTypeLabel")}
              value={filters.workType}
              onChange={(e) =>
                onFilterChange({ ...filters, workType: e.target.value as OpportunityWorkType | "all" })
              }
              className="rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {workTypes.map((wt) => (
                <option key={wt.id} value={wt.id}>
                  {wt.label}
                </option>
              ))}
            </select>

            {/* Bookmarked Filter Button */}
            <button
              type="button"
              onClick={() => onFilterChange({ ...filters, onlyBookmarked: !filters.onlyBookmarked })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                filters.onlyBookmarked
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Bookmark className={cn("size-3.5", filters.onlyBookmarked && "fill-current")} />
              <span>{t("opportunities.filter.savedOnly")}</span>
              <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.2 text-[10px] font-semibold text-foreground">
                {bookmarkedCount}
              </span>
            </button>

            {/* Reset Button */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <RotateCcw className="size-3" />
                <span>{t("common.reset")}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Incomplete Location Profile Notice */}
      {!hasLocationInProfile && !filters.locationQuery && (
        <div className="flex items-start gap-2.5 rounded-lg border border-blue-500/20 bg-blue-500/10 p-3 text-xs text-blue-900 dark:text-blue-200">
          <AlertCircle className="size-4 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-semibold">{t("opportunities.locationNotice.title")}</p>
            <p>{t("opportunities.locationNotice.text")}</p>
          </div>
        </div>
      )}

      {/* Results Count & Search Summary */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground">
        <p>
          {t("opportunities.results.showing")}{" "}
          <strong className="text-foreground">{totalResults}</strong>{" "}
          {t("opportunities.results.label")}
          {filters.locationQuery && (
            <span>
              {" "}
              {t("opportunities.results.inLocation")}{" "}
              <strong className="text-foreground">"{filters.locationQuery}"</strong>
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
