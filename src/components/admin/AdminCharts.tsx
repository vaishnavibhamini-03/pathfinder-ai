/**
 * LIFEPath AI — Admin Analytics Charts Component (Module 13)
 *
 * Implements accessible, responsive data visualizations using Recharts:
 * 1. Time-series activity (Registrations, Assessment Starts, Completions, Learning Steps)
 * 2. Assessment Conversion Funnel (Starts vs Completions)
 * 3. Distribution of Recommended Livelihood Pathways
 * 4. Most Frequently Identified Skill Gaps
 * 5. Opportunity Searches by Category
 *
 * NOTE: If no data is recorded in the period, displays a clear, honest empty state.
 * Never fabricates random numbers or fake distributions.
 */

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from "recharts";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import type {
  OpportunitySearchCategoryItem,
  PathwayDistributionItem,
  SkillGapDistributionItem,
  TimeSeriesActivityPoint,
} from "@/types/admin";
import { BarChart3, Inbox, Layers, TrendingUp, Sparkles, Target, Briefcase } from "lucide-react";

interface AdminChartsProps {
  timeSeries: TimeSeriesActivityPoint[];
  pathwayDistribution: PathwayDistributionItem[];
  skillGapDistribution: SkillGapDistributionItem[];
  opportunityCategoryDistribution: OpportunitySearchCategoryItem[];
}

export function AdminCharts({
  timeSeries,
  pathwayDistribution,
  skillGapDistribution,
  opportunityCategoryDistribution,
}: AdminChartsProps) {
  const { t, language } = useLanguage();
  const isTe = language === "te";

  // Check if datasets have activity
  const hasTimeSeriesData = timeSeries.some(
    (d) => d.registrations > 0 || d.assessmentStarts > 0 || d.assessmentCompletions > 0 || d.stepsCompleted > 0
  );

  const hasPathwayData = pathwayDistribution.some((p) => p.count > 0);
  const hasSkillGapData = skillGapDistribution.some((g) => g.count > 0);
  const hasOpportunityData = opportunityCategoryDistribution.some((o) => o.count > 0);

  const PATHWAY_COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ec4899", "#14b8a6"];

  return (
    <div className="space-y-8">
      {/* 1. Activity Trends Over Time */}
      <Card className="rounded-xl border border-border p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border pb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <TrendingUp className="size-4 text-accent" />
              <span>{t("admin.chart.activityTitle")}</span>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("admin.chart.activitySubtitle")}
            </p>
          </div>
        </div>

        <div className="mt-6 h-72 sm:h-80 w-full">
          {hasTimeSeriesData ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorStarts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorCompletions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
                <Area
                  type="monotone"
                  dataKey="assessmentStarts"
                  name={isTe ? "అసెస్‌మెంట్ ప్రారంభాలు" : "Assessment Starts"}
                  stroke="#3b82f6"
                  fillOpacity={1}
                  fill="url(#colorStarts)"
                />
                <Area
                  type="monotone"
                  dataKey="assessmentCompletions"
                  name={isTe ? "అసెస్‌మెంట్ ముగింపులు" : "Assessment Completions"}
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#colorCompletions)"
                />
                <Area
                  type="monotone"
                  dataKey="stepsCompleted"
                  name={isTe ? "అభ్యాస అడుగులు" : "Steps Completed"}
                  stroke="#8b5cf6"
                  fill="none"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="grid h-full place-items-center text-center">
              <div className="space-y-2">
                <Inbox className="mx-auto size-8 text-muted-foreground/60" />
                <p className="text-sm font-medium text-muted-foreground">
                  {t("admin.chart.noData")}
                </p>
                <p className="text-xs text-muted-foreground/80">
                  {t("admin.chart.noDataSub")}
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* 2. Side-by-Side: Pathway Distribution & Common Skill Gaps */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pathway Distribution */}
        <Card className="rounded-xl border border-border p-5 sm:p-6 shadow-sm">
          <div className="border-b border-border pb-3">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <span>{t("admin.chart.pathwaysTitle")}</span>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("admin.chart.pathwaysSubtitle")}
            </p>
          </div>

          <div className="mt-5 h-64 sm:h-72 w-full">
            {hasPathwayData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pathwayDistribution} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey={isTe ? "title_te" : "title"}
                    tick={{ fontSize: 11 }}
                    width={110}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" name={isTe ? "సిఫార్సులు" : "Recommendations"} radius={[0, 4, 4, 0]}>
                    {pathwayDistribution.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PATHWAY_COLORS[index % PATHWAY_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-center">
                <div className="space-y-1.5">
                  <Inbox className="mx-auto size-7 text-muted-foreground/60" />
                  <p className="text-xs font-medium text-muted-foreground">
                    {t("admin.chart.noData")}
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Most Frequently Identified Skill Gaps */}
        <Card className="rounded-xl border border-border p-5 sm:p-6 shadow-sm">
          <div className="border-b border-border pb-3">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Target className="size-4 text-blue-500" />
              <span>{t("admin.chart.gapsTitle")}</span>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("admin.chart.gapsSubtitle")}
            </p>
          </div>

          <div className="mt-5 h-64 sm:h-72 w-full">
            {hasSkillGapData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillGapDistribution} margin={{ top: 5, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="skill_name" tick={{ fontSize: 10 }} angle={-25} textAnchor="end" height={40} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" name={isTe ? "గుర్తించిన అంతరాలు" : "Gaps Count"} fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-center">
                <div className="space-y-1.5">
                  <Inbox className="mx-auto size-7 text-muted-foreground/60" />
                  <p className="text-xs font-medium text-muted-foreground">
                    {t("admin.chart.noData")}
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* 3. Opportunity Searches by Category */}
      <Card className="rounded-xl border border-border p-5 sm:p-6 shadow-sm">
        <div className="border-b border-border pb-3">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Briefcase className="size-4 text-emerald-500" />
            <span>{t("admin.chart.opportunitiesTitle")}</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t("admin.chart.opportunitiesSubtitle")}
          </p>
        </div>

        <div className="mt-5 h-64 w-full">
          {hasOpportunityData ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={opportunityCategoryDistribution} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis
                  dataKey={isTe ? "label_te" : "label"}
                  tick={{ fontSize: 10 }}
                  angle={-20}
                  textAnchor="end"
                  height={35}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" name={isTe ? "శోధనలు" : "Searches"} fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="grid h-full place-items-center text-center">
              <div className="space-y-1.5">
                <Inbox className="mx-auto size-7 text-muted-foreground/60" />
                <p className="text-xs font-medium text-muted-foreground">
                  {t("admin.chart.noData")}
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
