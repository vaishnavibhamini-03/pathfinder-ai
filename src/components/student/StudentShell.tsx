import { useEffect, useMemo, useState } from "react";
import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Briefcase,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Route as RouteIcon,
  ShieldCheck,
  Sparkles,
  Target,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/Button";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Wordmark } from "@/components/Wordmark";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/translations";

type NavLinkItem = {
  to:
    | "/dashboard"
    | "/profile"
    | "/assessment"
    | "/recommendations"
    | "/skill-gaps"
    | "/learning-path"
    | "/opportunities"
    | "/admin";
  key: TranslationKey;
  icon: typeof User;
};

const baseLinks: NavLinkItem[] = [
  { to: "/dashboard", key: "studentNav.dashboard", icon: LayoutDashboard },
  { to: "/profile", key: "studentNav.profile", icon: User },
  { to: "/assessment", key: "studentNav.assessment", icon: ClipboardList },
  { to: "/recommendations", key: "studentNav.recommendations", icon: Sparkles },
  { to: "/skill-gaps", key: "studentNav.skillGaps", icon: Target },
  { to: "/learning-path", key: "studentNav.learningPath", icon: RouteIcon },
  { to: "/opportunities", key: "studentNav.opportunities", icon: Briefcase },
];

export function StudentShell() {
  const { user, ready, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const initials = useMemo(
    () =>
      user?.full_name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase() ?? "",
    [user]
  );

  const isAdmin = useMemo(
    () =>
      user?.role === "admin" ||
      user?.identifier === "admin@lifepath.ai" ||
      (user as any)?.email === "admin@lifepath.ai",
    [user]
  );

  const links = useMemo<NavLinkItem[]>(() => {
    if (isAdmin) {
      return [
        ...baseLinks,
        { to: "/admin", key: "studentNav.admin", icon: ShieldCheck },
      ];
    }
    return baseLinks;
  }, [isAdmin]);

  useEffect(() => {
    if (ready && !user) void navigate({ to: "/login", replace: true });
  }, [ready, user, navigate]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  if (!ready || !user) return <div className="min-h-screen bg-background" aria-busy="true" />;

  async function handleLogout() {
    await logout();
    await navigate({ to: "/", replace: true });
  }

  const nav = (
    <nav aria-label={t("studentNav.label")} className="grid gap-1.5">
      {links.map(({ to, key, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
        >
          <Icon className="size-[18px] shrink-0" aria-hidden="true" />
          {t(key)}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-card p-5 md:flex">
        <Wordmark />
        <div className="mt-8 flex items-center gap-3 border-b border-border pb-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.full_name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {isAdmin ? t("studentNav.adminRole") : t("studentNav.student")}
            </p>
          </div>
        </div>
        <div className="mt-5 flex-1">{nav}</div>
        <div className="grid gap-3 border-t border-border pt-5">
          <LanguageSelector />
          <div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">{t("studentNav.appearance")}</span><ThemeToggle /></div>
          <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}><LogOut className="size-4" aria-hidden="true" />{t("auth.logout")}</Button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur md:hidden">
        <Wordmark />
        <div className="flex items-center gap-2"><ThemeToggle /><Button variant="secondary" className="size-11 px-0" aria-label={t("studentNav.open")} aria-expanded={open} onClick={() => setOpen(true)}><Menu className="size-5" aria-hidden="true" /></Button></div>
      </header>

      {open ? <div className="fixed inset-0 z-50 md:hidden"><button className="absolute inset-0 bg-foreground/30" aria-label={t("studentNav.close")} onClick={() => setOpen(false)} /><div role="dialog" aria-modal="true" aria-label={t("studentNav.label")} className="absolute inset-y-0 right-0 w-[min(88vw,21rem)] overflow-y-auto bg-card p-5 shadow-xl"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{initials}</span><span className="max-w-40 truncate font-semibold">{user.full_name}</span></div><Button variant="ghost" className="size-11 px-0" aria-label={t("studentNav.close")} onClick={() => setOpen(false)}><X className="size-5" aria-hidden="true" /></Button></div><div className="mt-7">{nav}</div><div className="mt-7 grid gap-4 border-t border-border pt-5"><LanguageSelector /><Button variant="secondary" onClick={handleLogout}><LogOut className="size-4" aria-hidden="true" />{t("auth.logout")}</Button></div></div></div> : null}

      <main id="main" className="min-h-screen md:ml-64"><Outlet /></main>
    </div>
  );
}
