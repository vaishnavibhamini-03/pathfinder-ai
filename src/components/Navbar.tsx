import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { LanguageSelector } from "./LanguageSelector";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { ButtonLink } from "./Button";
import { Wordmark } from "./Wordmark";
import { useAuth } from "@/context/AuthContext";

export const navLinks = [
  { to: "/", key: "nav.home" },
  { to: "/about", key: "nav.about" },
  { to: "/features", key: "nav.features" },
  { to: "/how-it-works", key: "nav.howItWorks" },
  { to: "/contact", key: "nav.contact" },
] as const;

export function Navbar() {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <nav className="flex h-16 items-center justify-between gap-3" aria-label={t("nav.primaryLabel")}>
          <Wordmark />

          <div className="hidden items-center gap-6 text-[15px] text-muted-foreground md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: link.to === "/" }}
                className="relative py-1 transition-colors hover:text-foreground data-[status=active]:font-medium data-[status=active]:text-foreground"
              >
                {t(link.key)}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector className="hidden sm:inline-flex" />
            <ThemeToggle />
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="hidden min-h-10 items-center rounded-full px-3 text-[14px] font-medium text-foreground hover:bg-muted sm:inline-flex"
                >
                  {t("nav.dashboard")}
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await navigate({ to: "/" });
                    await logout();
                  }}
                  className="hidden min-h-10 items-center rounded-full bg-card px-4 text-[14px] font-medium text-foreground ring-1 ring-input sm:inline-flex"
                >
                  {t("auth.logout")}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden min-h-10 items-center rounded-full px-3 text-[14px] font-medium text-foreground hover:bg-muted sm:inline-flex"
                >
                  {t("nav.login")}
                </Link>
                <ButtonLink to="/register" variant="accent" className="hidden sm:inline-flex">
                  {t("nav.register")}
                </ButtonLink>
              </>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t("nav.openMenu")}
              aria-expanded={menuOpen}
              className="grid size-10 place-items-center rounded-full bg-card text-foreground ring-1 ring-border md:hidden"
            >
              <Menu className="size-[18px]" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </div>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
