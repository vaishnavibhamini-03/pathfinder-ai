import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

export function FeatureCard({
  icon: Icon,
  title,
  text,
  tone = "primary",
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  tone?: "primary" | "accent";
}) {
  return (
    <Card as="li" className="transition-transform duration-200 hover:-translate-y-1">
      <span
        className={cn(
          "grid size-11 place-items-center rounded-xl",
          tone === "primary" ? "bg-primary/10 text-primary" : "bg-accent/15 text-accent",
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-[17px] font-semibold">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{text}</p>
    </Card>
  );
}
