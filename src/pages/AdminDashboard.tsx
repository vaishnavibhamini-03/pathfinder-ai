/**
 * LIFEPath AI — Protected Admin Dashboard Page (Module 13)
 *
 * Provides authorized administrators with real-time analytics,
 * aggregate assessment metrics, learning-path completion rates,
 * opportunity search telemetry, and privacy-protected user overviews.
 */

import { useEffect, useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  Users,
  UserPlus,
  ClipboardList,
  CheckCircle2,
  Percent,
  Sparkles,
  BookOpen,
  Route as RouteIcon,
  Briefcase,
  AlertCircle,
  Loader2,
  Lock,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getAdminDashboardMetrics,
  verifyAdminAccess,
} from "@/services/adminService";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { AdminMetricCard } from "@/components/admin/AdminMetricCard";
import { AdminDateFilter } from "@/components/admin/AdminDateFilter";
import { AdminCharts } from "@/components/admin/AdminCharts";
import { AdminUserTable } from "@/components/admin/AdminUserTable";
import type { AdminDashboardData, AdminDateRangePreset } from "@/types/admin";

export function AdminDashboardPage() {
  const { t, language } = useLanguage();
  const { user, ready } = useAuth();
  const isTe = language === "te";

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Date Filter State
  const [datePreset, setDatePreset] = useState<AdminDateRangePreset>("30d");
  const [customStart, setCustomStart] = useState<string>("");
  const [customEnd, setCustomEnd] = useState<string>("");

  // Step 1: Security Authorization Check
  useEffect(() => {
    let isMounted = true;

    async function checkRole() {
      if (!ready) return;
      if (!user) {
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      try {
        const authorized = await verifyAdminAccess(user);
        if (!isMounted) return;
        setIsAdmin(authorized);

        if (authorized) {
          await loadMetrics(datePreset, customStart, customEnd);
        } else {
          setIsLoading(false);
        }
      } catch (err: any) {
        if (!isMounted) return;
        setIsAdmin(false);
        setIsLoading(false);
      }
    }

    checkRole();

    return () => {
      isMounted = false;
    };
  }, [user, ready]);

  // Step 2: Load Analytics Data
  async function loadMetrics(preset: AdminDateRangePreset, start?: string, end?: string) {
    if (!user) return;
    setIsLoading(true);
    setError(null);

    try {
      const data = await getAdminDashboardMetrics({
        user,
        preset,
        startDate: start,
        endDate: end,
      });
      setDashboardData(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load administrative analytics.");
    } finally {
      setIsLoading(false);
    }
  }

  // Handle Date Filter Change
  const handleRangeChange = (preset: AdminDateRangePreset, start?: string, end?: string) => {
    setDatePreset(preset);
    if (start && end) {
      setCustomStart(start);
      setCustomEnd(end);
      loadMetrics(preset, start, end);
    } else {
      setCustomStart("");
      setCustomEnd("");
      loadMetrics(preset);
    }
  };

  // 1. Loading Skeleton
  if (!ready || isLoading && isAdmin === null) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center space-y-4">
        <Loader2 className="mx-auto size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  // 2. Strict Security Access Denied Screen (403 Forbidden)
  if (!isAdmin) {
    return <AdminAccessDenied />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10 space-y-8">
      {/* Header Section */}
      <section className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-accent uppercase tracking-wider">
            <Lock className="size-4" aria-hidden="true" />
            <span>{t("admin.header.badge")}</span>
          </div>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl text-foreground">
            {t("admin.header.title")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            {t("admin.header.subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="size-4" />
          <span className="font-semibold">{t("admin.header.authVerified")}</span>
        </div>
      </section>

      {/* Date Filter Control */}
      <AdminDateFilter
        preset={datePreset}
        startDate={dashboardData?.dateRange.startDate || customStart}
        endDate={dashboardData?.dateRange.endDate || customEnd}
        onRangeChange={handleRangeChange}
      />

      {/* Error Banner with Retry */}
      {error && (
        <Card className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-center space-y-3">
          <AlertCircle className="mx-auto size-7 text-rose-500" />
          <h2 className="text-sm font-semibold text-foreground">{t("admin.error.title")}</h2>
          <p className="text-xs text-muted-foreground">{error}</p>
          <Button onClick={() => loadMetrics(datePreset, customStart, customEnd)} size="sm" variant="secondary">
            <RotateCcw className="size-3.5 mr-1.5" />
            {t("common.retry")}
          </Button>
        </Card>
      )}

      {/* Summary Metric Cards Grid */}
      {dashboardData && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label={t("admin.metrics.sectionTitle")}>
          <AdminMetricCard
            title={t("admin.metric.totalUsers")}
            value={dashboardData.metrics.total_registered_users}
            description={t("admin.metric.totalUsersDesc")}
            calculationDefinition={t("admin.metric.totalUsersDef")}
            icon={Users}
            periodLabel="All-Time"
            colorScheme="blue"
          />

          <AdminMetricCard
            title={t("admin.metric.newUsers")}
            value={dashboardData.metrics.new_users_in_period}
            description={t("admin.metric.newUsersDesc")}
            calculationDefinition={t("admin.metric.newUsersDef")}
            icon={UserPlus}
            periodLabel={datePreset.toUpperCase()}
            colorScheme="emerald"
          />

          <AdminMetricCard
            title={t("admin.metric.assessmentCompletions")}
            value={`${dashboardData.metrics.assessment_completions} / ${dashboardData.metrics.assessment_starts}`}
            description={t("admin.metric.assessmentCompletionsDesc")}
            calculationDefinition={t("admin.metric.assessmentCompletionsDef")}
            icon={ClipboardList}
            periodLabel={datePreset.toUpperCase()}
            colorScheme="purple"
          />

          <AdminMetricCard
            title={t("admin.metric.completionRate")}
            value={`${dashboardData.metrics.assessment_completion_rate}%`}
            description={t("admin.metric.completionRateDesc")}
            calculationDefinition={t("admin.metric.completionRateDef")}
            icon={Percent}
            periodLabel={datePreset.toUpperCase()}
            colorScheme="amber"
          />

          <AdminMetricCard
            title={t("admin.metric.skillsCount")}
            value={dashboardData.metrics.skills_identified_count}
            description={t("admin.metric.skillsCountDesc")}
            calculationDefinition={t("admin.metric.skillsCountDef")}
            icon={Sparkles}
            periodLabel={datePreset.toUpperCase()}
            colorScheme="indigo"
          />

          <AdminMetricCard
            title={t("admin.metric.learningPaths")}
            value={dashboardData.metrics.learning_paths_created}
            description={t("admin.metric.learningPathsDesc")}
            calculationDefinition={t("admin.metric.learningPathsDef")}
            icon={RouteIcon}
            periodLabel={datePreset.toUpperCase()}
            colorScheme="blue"
          />

          <AdminMetricCard
            title={t("admin.metric.stepCompletionRate")}
            value={`${dashboardData.metrics.learning_step_completion_rate}%`}
            description={t("admin.metric.stepCompletionRateDesc")}
            calculationDefinition={t("admin.metric.stepCompletionRateDef")}
            icon={CheckCircle2}
            periodLabel={datePreset.toUpperCase()}
            colorScheme="emerald"
          />

          <AdminMetricCard
            title={t("admin.metric.opportunitySearches")}
            value={dashboardData.metrics.opportunity_searches_count}
            description={t("admin.metric.opportunitySearchesDesc")}
            calculationDefinition={t("admin.metric.opportunitySearchesDef")}
            icon={Briefcase}
            periodLabel={datePreset.toUpperCase()}
            colorScheme="rose"
          />
        </section>
      )}

      {/* Visual Charts & Breakdowns */}
      {dashboardData && (
        <AdminCharts
          timeSeries={dashboardData.timeSeries}
          pathwayDistribution={dashboardData.pathwayDistribution}
          skillGapDistribution={dashboardData.skillGapDistribution}
          opportunityCategoryDistribution={dashboardData.opportunityCategoryDistribution}
        />
      )}

      {/* Privacy-Protected User Overview Table */}
      {dashboardData && (
        <AdminUserTable users={dashboardData.recentUsers} />
      )}

      {/* Administrative System & Governance Notice */}
      <footer className="border-t border-border pt-6 text-xs text-muted-foreground leading-relaxed space-y-1.5">
        <p className="font-semibold text-foreground">
          {t("admin.notice.title")}
        </p>
        <p>{t("admin.notice.text")}</p>
      </footer>
    </div>
  );
}
