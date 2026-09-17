import { PageLayout } from "@/components/PageLayout";
import { ButtonLink } from "@/components/Button";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/translations";

export function PlaceholderPage({ titleKey }: { titleKey: TranslationKey }) {
  const { t } = useLanguage();

  return (
    <PageLayout>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-0 size-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-10 size-72 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative mx-auto flex max-w-2xl flex-col items-center px-5 py-24 text-center sm:px-8 sm:py-32">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-accent">{t(titleKey)}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">LIFEPath AI</h1>
          <p className="mt-4 text-lg text-muted-foreground">{t("placeholder.soon")}</p>
          <ButtonLink to="/" size="lg" className="mt-8">
            {t("placeholder.back")}
          </ButtonLink>
        </div>
      </section>
    </PageLayout>
  );
}
