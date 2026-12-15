/**
 * LIFEPath AI — Local Livelihood Opportunities Page (Module 12)
 *
 * Provides a discovery and guidance portal for local livelihood opportunities,
 * entry-level jobs, internships/apprenticeships, skill training centres,
 * self-employment/entrepreneurship schemes, agriculture resources, and career centres.
 */

import { useEffect, useState, useMemo } from "react";

import {
  Briefcase,
  ExternalLink,
  RotateCcw,
  Search,
  Bookmark,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { PageHeader } from "@/components/PageLayout";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getProfile, type StudentProfile } from "@/services/profileService";
import { getAssessment, type AssessmentState } from "@/services/assessmentService";
import { loadUserSkills } from "@/services/skillPersistenceService";
import { DEMO_LIVELIHOOD_PATHWAYS } from "@/services/pathwayService";
import {
  getPersonalizedOpportunities,
  loadUserBookmarks,
  toggleOpportunityBookmark,
} from "@/services/opportunityService";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { OpportunityFilters } from "@/components/opportunities/OpportunityFilters";
import { OpportunitySafetyNotice } from "@/components/opportunities/OpportunitySafetyNotice";
import { OpportunityVoiceBar } from "@/components/opportunities/OpportunityVoiceBar";
import type {
  OpportunityCategory,
  OpportunityItem,
  OpportunitySearchFilters,
  OpportunityVoiceQuery,
  OpportunityWorkType,
} from "@/types/opportunities";
import type { MappedSkillRecord } from "@/types/skills";
import type { LivelihoodPathway } from "@/types/skillGaps";

export function OpportunitiesPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();

  // URL Query Parameters support (?pathway=pw-agri-01&category=jobs)
  const searchParams = typeof window !== "undefined"
    ? new URLSearchParams(window.location.search)
    : new URLSearchParams();

  const queryPathway = searchParams.get("pathway") || "all";
  const queryCategory = (searchParams.get("category") as OpportunityCategory) || "all";

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [assessment, setAssessment] = useState<AssessmentState | null>(null);
  const [userSkills, setUserSkills] = useState<MappedSkillRecord[]>([]);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search and Filter State
  const [filters, setFilters] = useState<OpportunitySearchFilters>({
    locationQuery: "",
    category: queryCategory,
    pathwayId: queryPathway,
    keyword: "",
    workType: "all",
    onlyBookmarked: false,
  });

  // Load User Data & Bookmarks
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      if (!user) return;
      setIsLoading(true);
      setError(null);

      try {
        const prof = await getProfile(user, language);
        const assess = getAssessment(user.id);
        const { skills } = await loadUserSkills(user.id);
        const userBookmarks = await loadUserBookmarks(user.id);

        if (!isMounted) return;

        setProfile(prof);
        setAssessment(assess);
        setUserSkills(skills);
        setBookmarks(userBookmarks);

        // Pre-fill location if known in assessment profile
        const knownRegion = assess?.profile?.locationPreferences?.preferredRegion?.trim() || "";
        if (knownRegion && !filters.locationQuery) {
          setFilters((prev) => ({ ...prev, locationQuery: knownRegion }));
        }
      } catch (err: any) {
        if (!isMounted) return;
        setError(err?.message || "Failed to load user profile or bookmarks");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [user, language]);

  // Determine current selected pathway
  const selectedPathway: LivelihoodPathway | null = useMemo(() => {
    if (filters.pathwayId === "all") return null;
    return (
      DEMO_LIVELIHOOD_PATHWAYS.find((p) => p.pathway_id === filters.pathwayId) || null
    );
  }, [filters.pathwayId]);

  // Compute Personalized Filtered Opportunities
  const opportunities = useMemo(() => {
    return getPersonalizedOpportunities({
      profile,
      assessmentProfile: assessment?.profile ?? null,
      userSkills,
      pathway: selectedPathway,
      filters,
      bookmarkedIds: bookmarks,
      language,
    });
  }, [profile, assessment, userSkills, selectedPathway, filters, bookmarks, language]);

  // Handle Bookmark Toggle
  const handleToggleBookmark = async (opportunityId: string) => {
    if (!user) return;

    // Optimistic UI update
    setBookmarks((prev) => {
      const next = new Set(prev);
      if (next.has(opportunityId)) next.delete(opportunityId);
      else next.add(opportunityId);
      return next;
    });

    try {
      await toggleOpportunityBookmark({
        userId: user.id,
        opportunityId,
      });
    } catch {
      // Revert if failed
      setBookmarks((prev) => {
        const next = new Set(prev);
        if (next.has(opportunityId)) next.delete(opportunityId);
        else next.add(opportunityId);
        return next;
      });
    }
  };

  // Handle Voice Assistant Filter Application
  const handleApplyVoiceFilters = (
    updated: Partial<OpportunitySearchFilters>,
    _voiceQuery: OpportunityVoiceQuery
  ) => {
    setFilters((prev) => ({
      ...prev,
      ...updated,
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      locationQuery: "",
      category: "all",
      pathwayId: "all",
      keyword: "",
      workType: "all",
      onlyBookmarked: false,
    });
  };

  const hasLocationInProfile = Boolean(
    assessment?.profile?.locationPreferences?.preferredRegion?.trim()
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10 space-y-8">
      {/* Page Header */}
      <section className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-accent uppercase tracking-wider">
            <Briefcase className="size-4" aria-hidden="true" />
            <span>{t("opportunities.page.badge")}</span>
          </div>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl text-foreground">
            {t("opportunities.page.title")}
          </h1>
          <p className="mt-2 max-w-3xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            {t("opportunities.page.subtitle")}
          </p>
        </div>

        {selectedPathway && (
          <div className="rounded-lg border border-accent/30 bg-accent/10 px-4 py-2 text-xs sm:text-sm">
            <span className="text-muted-foreground">{t("opportunities.header.activePathway")}: </span>
            <strong className="text-foreground">
              {language === "te" ? selectedPathway.title_te : selectedPathway.title}
            </strong>
          </div>
        )}
      </section>

      {/* Safety Notice Banner */}
      <OpportunitySafetyNotice />

      {/* Voice Assistant Interaction Bar */}
      <OpportunityVoiceBar
        currentFilters={filters}
        onApplyVoiceFilters={handleApplyVoiceFilters}
      />

      {/* Filters & Location Selection */}
      <OpportunityFilters
        filters={filters}
        onFilterChange={setFilters}
        onResetFilters={handleResetFilters}
        pathways={DEMO_LIVELIHOOD_PATHWAYS}
        totalResults={opportunities.length}
        bookmarkedCount={bookmarks.size}
        hasLocationInProfile={hasLocationInProfile}
      />

      {/* Results Section */}
      {error ? (
        <Card className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center space-y-3">
          <AlertCircle className="mx-auto size-8 text-rose-500" aria-hidden="true" />
          <h2 className="text-base font-semibold text-foreground">
            {t("opportunities.error.title")}
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">{error}</p>
          <Button onClick={() => window.location.reload()} variant="secondary" size="sm">
            <RotateCcw className="size-4 mr-2" />
            {t("common.retry")}
          </Button>
        </Card>
      ) : opportunities.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {opportunities.map((opp) => (
            <OpportunityCard
              key={opp.id}
              opportunity={opp}
              isBookmarked={bookmarks.has(opp.id)}
              onToggleBookmark={handleToggleBookmark}
            />
          ))}
        </div>
      ) : (
        /* Empty Results State: Clear message + Alternative official search portals */
        <Card className="rounded-xl border border-dashed border-border p-8 sm:p-12 text-center space-y-5">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <Search className="size-6" aria-hidden="true" />
          </div>

          <div className="max-w-md mx-auto space-y-2">
            <h2 className="text-lg font-semibold text-foreground">
              {t("opportunities.empty.title")}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t("opportunities.empty.text")}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button onClick={handleResetFilters} variant="secondary" size="sm">
              <RotateCcw className="size-4 mr-1.5" />
              {t("opportunities.empty.resetButton")}
            </Button>
          </div>

          {/* Alternative Official Portals Direct Search */}
          <div className="mt-8 border-t border-border pt-6 text-left max-w-2xl mx-auto space-y-3">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="size-4 text-accent" />
              <span>{t("opportunities.empty.alternativeTitle")}</span>
            </h3>

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <a
                href="https://www.ncs.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border border-border bg-card p-3 hover:border-accent hover:bg-muted transition-colors"
              >
                <div>
                  <p className="font-semibold text-foreground">National Career Service (NCS)</p>
                  <p className="text-muted-foreground">Search Pan-India job vacancies</p>
                </div>
                <ExternalLink className="size-4 text-muted-foreground" />
              </a>

              <a
                href="https://www.apprenticeshipindia.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border border-border bg-card p-3 hover:border-accent hover:bg-muted transition-colors"
              >
                <div>
                  <p className="font-semibold text-foreground">Apprenticeship India (NAPS)</p>
                  <p className="text-muted-foreground">Search industry apprenticeships</p>
                </div>
                <ExternalLink className="size-4 text-muted-foreground" />
              </a>

              <a
                href="https://www.skillindiadigital.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border border-border bg-card p-3 hover:border-accent hover:bg-muted transition-colors"
              >
                <div>
                  <p className="font-semibold text-foreground">Skill India Digital Hub</p>
                  <p className="text-muted-foreground">Locate nearby PMKVY training centres</p>
                </div>
                <ExternalLink className="size-4 text-muted-foreground" />
              </a>

              <a
                href="https://pmvishwakarma.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border border-border bg-card p-3 hover:border-accent hover:bg-muted transition-colors"
              >
                <div>
                  <p className="font-semibold text-foreground">PM Vishwakarma Portal</p>
                  <p className="text-muted-foreground">Artisan toolkits & enterprise support</p>
                </div>
                <ExternalLink className="size-4 text-muted-foreground" />
              </a>
            </div>
          </div>
        </Card>
      )}

      {/* Statutory Disclaimer & Boundary */}
      <footer className="border-t border-border pt-6 text-xs text-muted-foreground leading-relaxed space-y-1">
        <p className="font-medium text-foreground">
          {t("opportunities.disclaimer.title")}
        </p>
        <p>{t("opportunities.disclaimer.text")}</p>
      </footer>
    </div>
  );
}
