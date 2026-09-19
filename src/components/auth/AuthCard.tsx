import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/context/LanguageContext";
import { Wordmark } from "@/components/Wordmark";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ThemeToggle } from "@/components/ThemeToggle";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string | undefined;
  children: ReactNode;
  footer?: ReactNode | undefined;
}) {
  const { t } = useLanguage();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-10 size-72 rounded-full bg-accent/15 blur-3xl" />

      <header className="relative mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Wordmark />
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </header>

      <main id="main" className="relative flex flex-1 items-start justify-center px-5 pb-16 pt-4 sm:px-8">
        <div className="w-full max-w-md">
          <div className="rounded-2xl bg-card p-6 ring-1 ring-border sm:p-8">
            <h1 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
            {subtitle ? (
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{subtitle}</p>
            ) : null}
            <div className="mt-6">{children}</div>
          </div>

          {footer ? <div className="mt-5 text-center text-[15px]">{footer}</div> : null}

          <div className="mt-4 text-center">
            <Link to="/" className="text-[15px] text-muted-foreground underline underline-offset-4 hover:text-foreground">
              {t("auth.backHome")}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
