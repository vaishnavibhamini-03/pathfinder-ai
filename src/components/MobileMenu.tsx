import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { LanguageSelector } from "./LanguageSelector";
import { navLinks } from "./Navbar";
import { ButtonLink } from "./Button";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "@tanstack/react-router";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 md:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-foreground/30 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("nav.primaryLabel")}
        className={`absolute inset-x-0 top-0 rounded-b-3xl bg-background p-5 shadow-lg transition-transform duration-300 ease-out ${
          open ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <LanguageSelector />
          <button
            type="button"
            onClick={onClose}
            aria-label={t("nav.closeMenu")}
            className="grid size-10 place-items-center rounded-full bg-card ring-1 ring-border"
          >
            <X className="size-[18px]" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-6 grid gap-1 text-[17px]" aria-label={t("nav.primaryLabel")}>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={onClose}
              activeOptions={{ exact: link.to === "/" }}
              className="rounded-xl px-3 py-3 text-muted-foreground hover:bg-muted data-[status=active]:bg-muted data-[status=active]:font-medium data-[status=active]:text-foreground"
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>

        <div className="mt-6 grid gap-3">
          {user ? (
            <>
              <ButtonLink to="/dashboard" variant="secondary" size="lg" onClick={onClose}>
                {t("nav.dashboard")}
              </ButtonLink>
              <ButtonLink
                to="/"
                variant="accent"
                size="lg"
                onClick={async () => {
                  onClose();
                  await navigate({ to: "/" });
                  await logout();
                }}
              >
                {t("auth.logout")}
              </ButtonLink>
            </>
          ) : (
            <>
              <ButtonLink to="/login" variant="secondary" size="lg" onClick={onClose}>
                {t("nav.login")}
              </ButtonLink>
              <ButtonLink to="/register" variant="accent" size="lg" onClick={onClose}>
                {t("nav.register")}
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
