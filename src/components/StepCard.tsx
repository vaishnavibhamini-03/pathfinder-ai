import type { LucideIcon } from "lucide-react";

export function StepCard({
  stepLabel,
  number,
  title,
  text,
  icon: Icon,
}: {
  stepLabel: string;
  number: number;
  title: string;
  text: string;
  icon?: LucideIcon;
}) {
  return (
    <li className="rounded-2xl bg-card p-6 text-card-foreground ring-1 ring-border">
      <div className="flex items-center gap-3">
        <span className="text-[13px] font-semibold uppercase tracking-[0.12em] text-accent">
          {stepLabel} {String(number).padStart(2, "0")}
        </span>
        {Icon ? <Icon className="size-4 text-primary" aria-hidden="true" /> : null}
      </div>
      <h3 className="mt-3 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{text}</p>
    </li>
  );
}
