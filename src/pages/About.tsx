import { Check } from "lucide-react";
import { PageHeader, PageLayout } from "@/components/PageLayout";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/translations";

const whoKeys = ["about.who.1", "about.who.2", "about.who.3", "about.who.4", "about.who.5"] as const;

export function AboutPage() {
  const { t } = useLanguage();

  return (
    <PageLayout>
      <PageHeader title={t("about.title")} description={t("about.intro")} />

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-5 lg:grid-cols-2">
          <Card as="article" className="p-7">
            <h2 className="text-xl font-semibold">{t("about.problem.title")}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{t("about.problem.text")}</p>
          </Card>
          <Card as="article" className="p-7">
            <h2 className="text-xl font-semibold">{t("about.approach.title")}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{t("about.approach.text")}</p>
          </Card>
          <Card as="article" className="p-7">
            <h2 className="text-xl font-semibold">{t("about.who.title")}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{t("about.who.text")}</p>
            <ul className="mt-4 grid gap-2">
              {whoKeys.map((key) => (
                <li key={key} className="flex items-center gap-2 text-[15px]">
                  <Check className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  {t(key as TranslationKey)}
                </li>
              ))}
            </ul>
          </Card>
          <article className="rounded-2xl bg-primary p-7 text-primary-foreground">
            <h2 className="text-xl font-semibold">{t("about.vision.title")}</h2>
            <p className="mt-3 text-pretty text-lg leading-relaxed">{t("about.vision.text")}</p>
          </article>
        </div>
      </section>
    </PageLayout>
  );
}
