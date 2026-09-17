import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ButtonLink } from "./Button";

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-10 size-96 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 -top-10 size-80 rounded-full bg-accent/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 size-72 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-5 py-20 text-center sm:px-8 sm:py-28">
        <p className="rise mb-6 inline-flex items-center gap-2 rounded-full bg-card px-4 py-1.5 text-[13px] font-medium text-primary ring-1 ring-border">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          {t("hero.badge")}
        </p>
        <h1 className="rise text-balance text-5xl font-semibold leading-none tracking-tight sm:text-6xl">
          {t("hero.title")}
        </h1>
        <p className="rise-delay-1 mx-auto mt-4 max-w-[30ch] text-balance text-xl font-medium text-primary sm:text-2xl">
          {t("hero.tagline")}
        </p>
        <p className="rise-delay-1 mx-auto mt-5 max-w-[52ch] text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t("hero.description")}
        </p>
        <div className="rise-delay-2 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink to="/assessment" size="lg" className="w-full sm:w-auto">
            {t("hero.startAssessment")}
            <ArrowRight className="size-4 text-accent" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink to="/about" variant="secondary" size="lg" className="w-full font-medium sm:w-auto">
            {t("hero.learnMore")}
          </ButtonLink>
        </div>
        <p className="rise-delay-2 mt-6 text-[14px] text-muted-foreground">{t("hero.note")}</p>
      </div>
    </section>
  );
}
