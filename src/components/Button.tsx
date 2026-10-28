import { Link } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

<<<<<<< Updated upstream
export type Variant = "primary" | "secondary" | "accent" | "ghost" | "default";
export type Size = "sm" | "md" | "lg";
=======
type Variant = "primary" | "secondary" | "accent" | "ghost" | "outline" | "destructive";
type Size = "sm" | "md" | "lg";
>>>>>>> Stashed changes

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-transform duration-200 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-card text-foreground ring-1 ring-input",
  accent: "bg-accent text-accent-foreground",
  ghost: "text-foreground hover:bg-muted",
<<<<<<< Updated upstream
  // "default" maps to the same appearance as "primary" for broad compatibility
  default: "bg-primary text-primary-foreground",
};

const sizes: Record<Size, string> = {
  sm: "min-h-8 px-3 text-xs",
=======
  outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
  destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
};

const sizes: Record<Size, string> = {
  sm: "min-h-9 px-3 text-xs",
>>>>>>> Stashed changes
  md: "min-h-11 px-4 text-[14px]",
  lg: "min-h-12 px-7 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
};

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return <button className={buttonClasses(variant, size, className)} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: Variant;
  size?: Size;
};

export function ButtonLink({ variant = "primary", size = "md", className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
