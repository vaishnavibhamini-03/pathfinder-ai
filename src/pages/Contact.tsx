import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { PageHeader, PageLayout } from "@/components/PageLayout";
import { Button } from "@/components/Button";
import { useLanguage } from "@/context/LanguageContext";

const fieldClasses =
  "min-h-12 w-full rounded-xl bg-card px-4 py-3 text-[15px] text-foreground ring-1 ring-input placeholder:text-muted-foreground";

export function ContactPage() {
  const { t } = useLanguage();
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <PageLayout>
      <PageHeader title={t("contact.title")} description={t("contact.subtitle")} />

      <section className="mx-auto max-w-2xl px-5 py-16 sm:px-8 sm:py-20">
        <form onSubmit={handleSubmit} className="grid gap-5 rounded-2xl bg-card p-6 ring-1 ring-border sm:p-8">
          <div className="grid gap-2">
            <label htmlFor="name" className="text-[15px] font-medium">
              {t("contact.name")}
            </label>
            <input id="name" name="name" type="text" required autoComplete="name" className={fieldClasses} />
          </div>

          <div className="grid gap-2">
            <label htmlFor="email" className="text-[15px] font-medium">
              {t("contact.email")}
            </label>
            <input id="email" name="email" type="email" required autoComplete="email" className={fieldClasses} />
          </div>

          <div className="grid gap-2">
            <label htmlFor="message" className="text-[15px] font-medium">
              {t("contact.message")}
            </label>
            <textarea id="message" name="message" required rows={5} className={`${fieldClasses} resize-y`} />
          </div>

          <Button type="submit" size="lg" className="w-full sm:w-auto sm:justify-self-start">
            {t("contact.send")}
          </Button>

          <p aria-live="polite" className="min-h-6">
            {submitted ? (
              <span className="inline-flex items-center gap-2 text-[15px] font-medium text-primary">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                {t("contact.success")}
              </span>
            ) : null}
          </p>
        </form>
      </section>
    </PageLayout>
  );
}
