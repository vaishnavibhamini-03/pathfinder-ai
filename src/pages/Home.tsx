import { Compass, GraduationCap, Lightbulb, Map, Route as RouteIcon, Search, Target, UserRound } from "lucide-react";
import { PageLayout } from "@/components/PageLayout";
import { HeroSection } from "@/components/HeroSection";
import { SectionHeading } from "@/components/SectionHeading";
import { FeatureCard } from "@/components/FeatureCard";
import { StepCard } from "@/components/StepCard";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/translations";

const features = [
  { n: 1, icon: GraduationCap, tone: "primary" as const },
  { n: 2, icon: Compass, tone: "accent" as const },
  { n: 3, icon: Target, tone: "primary" as const },
  { n: 4, icon: Lightbulb, tone: "accent" as const },
];

const steps = [
  { n: 1, icon: UserRound },
  { n: 2, icon: Search },
  { n: 3, icon: Map },
  { n: 4, icon: RouteIcon },
];

export function HomePage() {
  const { t } = useLanguage();

  return (
    <PageLayout>
      <HeroSection />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading eyebrow={t("homeFeatures.eyebrow")} title={t("homeFeatures.title")} />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <FeatureCard
                key={f.n}
                icon={f.icon}
                tone={f.tone}
                title={t(`homeFeatures.${f.n}.title` as TranslationKey)}
                text={t(`homeFeatures.${f.n}.text` as TranslationKey)}
              />
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-[48ch]">
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-accent">
              {t("homeSteps.eyebrow")}
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {t("homeSteps.title")}
            </h2>
          </div>
          <ol className="mt-10 grid gap-6 md:grid-cols-4 md:gap-4">
            {steps.map((s) => (
              <StepCard
                key={s.n}
                number={s.n}
                icon={s.icon}
                stepLabel={t("homeSteps.step")}
                title={t(`homeSteps.${s.n}.title` as TranslationKey)}
                text={t(`homeSteps.${s.n}.text` as TranslationKey)}
              />
            ))}
          </ol>
        </div>
      </section>
    </PageLayout>
  );
}
