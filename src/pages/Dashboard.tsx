import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { User, ClipboardList, Sparkles, Target, Route as RouteIcon, LogOut } from "lucide-react";
import { PageLayout } from "@/components/PageLayout";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import type { TranslationKey } from "@/translations";

const cards: { icon: typeof User; title: TranslationKey; text: TranslationKey }[] = [
  { icon: User, title: "dashboard.profile.title", text: "dashboard.profile.text" },
  { icon: ClipboardList, title: "dashboard.assessment.title", text: "dashboard.assessment.text" },
  { icon: Sparkles, title: "dashboard.recommendations.title", text: "dashboard.recommendations.text" },
  { icon: Target, title: "dashboard.gaps.title", text: "dashboard.gaps.text" },
  { icon: RouteIcon, title: "dashboard.path.title", text: "dashboard.path.text" },
];

export function DashboardPage() {
  const { t } = useLanguage();
  const { user, ready, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && !user) void navigate({ to: "/login", replace: true });
  }, [ready, user, navigate]);

  if (!ready || !user) return null;

  return (
    <PageLayout>
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <p className="text-[15px] font-medium text-accent">
            {t("dashboard.welcomeUser")}, {user.full_name}
          </p>
          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {t("dashboard.title")}
          </h1>
          <p className="mt-3 max-w-[60ch] text-pretty text-base text-muted-foreground sm:text-lg">
            {t("dashboard.subtitle")}
          </p>
          <Button
            variant="secondary"
            className="mt-6"
            onClick={async () => {
              await navigate({ to: "/" });
              await logout();
            }}
          >
            <LogOut className="size-4" aria-hidden="true" />
            {t("auth.logout")}
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ icon: Icon, title, text }) => (
            <Card key={title} as="li" className="grid gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-semibold">{t(title)}</h2>
              <p className="text-[15px] leading-relaxed text-muted-foreground">{t(text)}</p>
            </Card>
          ))}
        </ul>
      </section>
    </PageLayout>
  );
}
