import { PageHeader, PageLayout } from "@/components/PageLayout";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/translations";

const steps = [1, 2, 3, 4, 5];

export function HowItWorksPage() {
  const { t } = useLanguage();

  return (
    <PageLayout>
      <PageHeader title={t("how.title")} description={t("how.subtitle")} />

      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
        <ol className="relative grid gap-6 border-l border-border pl-8 sm:pl-10">
          {steps.map((n) => (
            <li key={n} className="relative rounded-2xl bg-card p-6 ring-1 ring-border">
              <span
                className="absolute -left-[2.55rem] top-6 grid size-8 place-items-center rounded-full bg-primary text-[14px] font-semibold text-primary-foreground sm:-left-[3.05rem]"
                aria-hidden="true"
              >
                {n}
              </span>
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-accent">
                {t("how.step")} {String(n).padStart(2, "0")}
              </p>
              <h2 className="mt-2 text-lg font-semibold">{t(`how.${n}.title` as TranslationKey)}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                {t(`how.${n}.text` as TranslationKey)}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </PageLayout>
  );
}
