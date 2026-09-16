import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function Wordmark({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2", className)} aria-label="LIFEPath AI — home">
      <span
        className={cn(
          "grid place-items-center rounded-md bg-primary font-bold text-primary-foreground",
          size === "lg" ? "size-9 text-lg" : "size-8",
        )}
        aria-hidden="true"
      >
        L
      </span>
      <span className={cn("font-semibold tracking-tight", size === "lg" ? "text-lg" : "text-[17px]")}>
        LIFEPath <span className="text-accent">AI</span>
      </span>
    </Link>
  );
}
