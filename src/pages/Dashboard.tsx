import { useEffect, useState } from "react";
import { BookOpen, Briefcase, ClipboardList, Clock3, Languages, Route as RouteIcon, Sparkles, Target, User } from "lucide-react";
import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getAssessment, type AssessmentState } from "@/services/assessmentService";
import { getProfile, type StudentProfile } from "@/services/profileService";
import type { TranslationKey } from "@/translations";
import { StudentLayout } from "@/components/student/StudentLayout";

const featureCards: { icon: typeof User; title: TranslationKey; text: TranslationKey; action: TranslationKey; to: "/profile" | "/assessment" | "/recommendations" | "/skill-gaps" | "/learning-path" | "/opportunities" }[] = [
  { icon: User, title: "dashboard.profile.title", text: "dashboard.profile.text", action: "dashboard.profile.action", to: "/profile" },
  { icon: ClipboardList, title: "dashboard.assessment.title", text: "dashboard.assessment.text", action: "dashboard.assessment.action", to: "/assessment" },
  { icon: Sparkles, title: "dashboard.recommendations.title", text: "dashboard.recommendations.text", action: "dashboard.recommendations.action", to: "/recommendations" },
  { icon: Target, title: "dashboard.gaps.title", text: "dashboard.gaps.text", action: "dashboard.gaps.action", to: "/skill-gaps" },
  { icon: RouteIcon, title: "dashboard.path.title", text: "dashboard.path.text", action: "dashboard.path.action", to: "/learning-path" },
  { icon: Briefcase, title: "dashboard.opportunities.title", text: "dashboard.opportunities.text", action: "dashboard.opportunities.action", to: "/opportunities" },
];

export function DashboardPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [assessment, setAssessment] = useState<AssessmentState | null>(null);

  useEffect(() => {
    if (!user) return;
    getProfile(user, language).then(setProfile);
    getAssessment(user.id).then(setAssessment);
  }, [user, language]);

  if (!user) return null;
  const missing = t("common.notProvided");
  const summary = [
    [t("profile.fullName"), profile?.full_name || user.full_name],
    [t("profile.preferredLanguage"), profile?.preferred_language === "te" ? "తెలుగు" : "English"],
    [t("profile.education"), profile?.highest_education || missing],
    [t("profile.skills"), profile?.existing_skills || missing],
    [t("profile.interests"), profile?.areas_of_interest || missing],
    [t("profile.experience"), profile?.work_experience || missing],
    [t("profile.employmentPreference"), profile?.employment_preference ? t(`profile.employment.${profile.employment_preference}` as TranslationKey) : missing],
  ];

  return (
    <StudentLayout>
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10">
        <section className="flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-sm font-semibold text-accent">{t("dashboard.welcomeUser")}, {user.full_name}</p><h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("dashboard.title")}</h1><p className="mt-3 max-w-2xl text-muted-foreground">{t("dashboard.subtitle")}</p></div>
          <ButtonLink to="/assessment" size="lg"><ClipboardList className="size-5" aria-hidden="true" />{assessment?.completed ? t("dashboard.viewAssessment") : t("dashboard.startAssessment")}</ButtonLink>
        </section>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <Card className="rounded-lg p-5 sm:p-6"><div className="flex items-center justify-between gap-4"><div><p className="text-sm font-medium text-accent">{t("dashboard.profileSummary")}</p><h2 className="mt-1 text-xl font-semibold">{t("dashboard.profile.title")}</h2></div><ButtonLink to="/profile" variant="secondary">{t("profile.edit")}</ButtonLink></div><dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">{summary.map(([label, value]) => <div key={label} className="border-t border-border pt-3"><dt className="text-xs font-medium text-muted-foreground">{label}</dt><dd className="mt-1 text-sm font-medium">{value}</dd></div>)}</dl></Card>
          <Card className="rounded-lg p-5 sm:p-6"><span className="grid size-11 place-items-center rounded-lg bg-primary/10 text-primary"><ClipboardList className="size-5" aria-hidden="true" /></span><h2 className="mt-5 text-xl font-semibold">{t("dashboard.assessment.title")}</h2><p className="mt-2 inline-flex rounded-full bg-muted px-3 py-1 text-sm font-medium">{assessment?.completed ? t("assessment.status.completed") : t("assessment.status.notStarted")}</p><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{assessment?.completed ? t("assessment.recorded") : t("dashboard.assessmentStatusText")}</p><ButtonLink to="/assessment" className="mt-5">{assessment?.completed ? t("assessment.view") : t("dashboard.startAssessment")}</ButtonLink></Card>
        </div>

        <section className="mt-10"><h2 className="text-2xl font-semibold">{t("dashboard.explore")}</h2><ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{featureCards.map(({ icon: Icon, title, text, action, to }) => <Card key={to} as="li" className="flex min-h-64 flex-col rounded-lg p-5"><span className="grid size-11 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" aria-hidden="true" /></span><h3 className="mt-5 text-lg font-semibold">{t(title)}</h3><p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{t(text)}</p><ButtonLink to={to} variant="secondary" className="mt-5 w-full">{t(action)}</ButtonLink></Card>)}</ul></section>

        <section className="mt-10"><Card className="rounded-lg p-5 sm:p-6"><div className="flex items-start gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent"><Clock3 className="size-5" aria-hidden="true" /></span><div><h2 className="text-xl font-semibold">{t("dashboard.history.title")}</h2><p className="mt-2 text-sm text-muted-foreground">{assessment?.completed ? t("dashboard.history.saved") : t("dashboard.history.empty")}</p></div></div></Card></section>
      </div>
    </StudentLayout>
  );
}
