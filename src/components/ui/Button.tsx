"use client";

import * as React from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

export function Button({
  className,
  variant = "secondary",
  size = "md",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-semibold transition",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--oscar-bg)]",
        "disabled:pointer-events-none disabled:opacity-60",
        size === "sm" && "h-9 px-3 text-sm",
        size === "md" && "h-10 px-4 text-sm",
        size === "lg" && "h-12 px-5 text-base",
        variant === "primary" &&
          "text-white shadow-lg shadow-indigo-500/20 bg-[linear-gradient(90deg,var(--oscar-primary-from),var(--oscar-primary-to))] hover:-translate-y-0.5 active:translate-y-0",
        variant === "secondary" &&
          "border border-[color:var(--oscar-border)] bg-white/40 text-[color:var(--oscar-fg)] backdrop-blur hover:bg-white/60 dark:bg-white/10 dark:hover:bg-white/15",
        variant === "ghost" &&
          "bg-transparent text-[color:var(--oscar-fg)] hover:bg-white/30 dark:hover:bg-white/10",
        variant === "danger" &&
          "bg-[color:var(--oscar-danger)] text-white hover:opacity-90",
        className,
      )}
      {...props}
    />
  );
}
