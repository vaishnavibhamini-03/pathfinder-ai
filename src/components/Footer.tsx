import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/context/LanguageContext";
import { navLinks } from "./Navbar";
import { Wordmark } from "./Wordmark";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-[34ch]">
            <Wordmark size="lg" />
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{t("brand.tagline")}</p>
          </div>
          <nav
            className="grid grid-cols-2 gap-x-10 gap-y-2 text-[15px] text-muted-foreground sm:grid-cols-1"
            aria-label={t("footer.nav")}
          >
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: link.to === "/" }}
                className="py-1 transition-colors hover:text-foreground"
              >
                {t(link.key)}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-10 border-t border-border pt-6 text-[14px] text-muted-foreground">
          {t("footer.rights")}
        </div>
      </div>
    </footer>
  );
}
