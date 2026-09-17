import {
  Briefcase,
  Languages,
  LayoutList,
  Mic,
  Network,
  ScanSearch,
  SlidersHorizontal,
  UserSearch,
} from "lucide-react";
import { PageHeader, PageLayout } from "@/components/PageLayout";
import { FeatureCard } from "@/components/FeatureCard";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/translations";

const items = [
  { n: 1, icon: Languages },
  { n: 2, icon: Mic },
  { n: 3, icon: UserSearch },
  { n: 4, icon: ScanSearch },
  { n: 5, icon: SlidersHorizontal },
  { n: 6, icon: Network },
  { n: 7, icon: LayoutList },
  { n: 8, icon: Briefcase },
];

export function FeaturesPage() {
  const { t } = useLanguage();

  return (
    <PageLayout>
      <PageHeader title={t("features.title")} description={t("features.subtitle")} />

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <FeatureCard
              key={item.n}
              icon={item.icon}
              tone={item.n % 2 === 0 ? "accent" : "primary"}
              title={t(`features.${item.n}.title` as TranslationKey)}
              text={t(`features.${item.n}.text` as TranslationKey)}
            />
          ))}
        </ul>
      </section>
    </PageLayout>
  );
}
