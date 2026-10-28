import { useLanguage } from "@/context/LanguageContext";
import { supportedLanguages } from "@/translations";
import { cn } from "@/lib/utils";

export function LanguageSelector({ className }: { className?: string }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t("lang.label")}
      className={cn("inline-flex items-center rounded-full bg-card p-1 text-[13px] ring-1 ring-border", className)}
    >
      {supportedLanguages.map((item) => {
        const active = item.code === language;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLanguage(item.code)}
            aria-pressed={active}
            className={cn(
              "min-h-9 rounded-full px-3 font-medium transition-colors",
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.nativeName}
          </button>
        );
      })}
    </div>
  );
}
