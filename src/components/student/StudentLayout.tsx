import { type ReactNode, useState, useEffect } from "react";
import { Link, useRouter, useLocation } from "@tanstack/react-router";
import { 
  LayoutDashboard, 
  User, 
  ClipboardList, 
  Sparkles, 
  Target, 
  Route as RouteIcon, 
  LogOut, 
  Menu, 
  X 
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/Button";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "dashboard.title" },
  { to: "/profile", icon: User, label: "dashboard.profile.title" },
  { to: "/assessment", icon: ClipboardList, label: "dashboard.assessment.title" },
  { to: "/recommendations", icon: Sparkles, label: "dashboard.recommendations.title" },
  { to: "/skill-gaps", icon: Target, label: "dashboard.gaps.title" },
  { to: "/learning-path", icon: RouteIcon, label: "dashboard.path.title" },
];

export function StudentLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      router.navigate({ to: "/login" });
    }
  }, [user, router]);

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.navigate({ to: "/" });
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-border bg-card md:flex">
        <div className="flex h-16 items-center border-b border-border px-6">
          <Wordmark />
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto px-4 py-6">
          <div className="mb-6 px-2">
            <p className="text-sm font-medium text-muted-foreground">{t("dashboard.welcomeUser")},</p>
            <p className="font-semibold">{user.full_name}</p>
          </div>

          <nav className="flex-1 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to || (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  )}
                >
                  <item.icon className="size-5" />
                  {t(item.label as any)}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-border p-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-2">
              <LanguageSelector />
              <ThemeToggle />
            </div>
            <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" onClick={handleLogout}>
              <LogOut className="size-5" />
              {t("auth.logout" as any)}
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex flex-1 flex-col md:hidden">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background px-4">
          <Wordmark />
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Menu className="size-6" />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto pb-20">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background pb-safe">
          <nav className="flex h-16 items-center justify-around px-2">
             {navItems.slice(0, 4).map((item) => {
               const isActive = location.pathname === item.to || (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
               return (
                 <Link
                   key={item.to}
                   to={item.to}
                   className={cn(
                     "flex flex-col items-center justify-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
                     isActive
                       ? "text-primary"
                       : "text-muted-foreground hover:text-foreground"
                   )}
                 >
                   <item.icon className="size-5" />
                   <span className="sr-only">{t(item.label as any)}</span>
                 </Link>
               );
             })}
             <button
               onClick={() => setMobileMenuOpen(true)}
               className="flex flex-col items-center justify-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
             >
               <Menu className="size-5" />
               <span className="sr-only">Menu</span>
             </button>
          </nav>
        </div>
      </div>

      {/* Main Content (Desktop) */}
      <main className="hidden flex-1 flex-col overflow-y-auto md:flex">
        {children}
      </main>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed inset-y-0 right-0 w-3/4 max-w-sm border-l border-border bg-card p-6 shadow-xl animate-in slide-in-from-right-full overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <Wordmark />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="size-6" />
              </button>
            </div>
            
            <div className="mb-6">
              <p className="text-sm font-medium text-muted-foreground">{t("dashboard.welcomeUser")},</p>
              <p className="font-semibold text-lg">{user.full_name}</p>
            </div>

            <nav className="flex flex-col gap-2">
              {navItems.map((item) => {
                const isActive = location.pathname === item.to || (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-4 py-3 text-base font-medium transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <item.icon className="size-5" />
                    {t(item.label as any)}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-8 border-t border-border pt-6">
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <LanguageSelector />
                  <ThemeToggle />
                </div>
                <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" onClick={handleLogout}>
                  <LogOut className="size-5" />
                  {t("auth.logout" as any)}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
