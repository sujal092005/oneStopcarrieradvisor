"use client";

import * as React from "react";
import { cn } from "@/utils/cn";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-2xl border border-[color:var(--oscar-border)] bg-white/40 px-4 text-sm text-[color:var(--oscar-fg)] outline-none backdrop-blur",
        "placeholder:text-[color:var(--oscar-muted)] focus:border-indigo-500/40 focus:ring-2 focus:ring-indigo-500/20",
        "dark:bg-white/10",
        className,
      )}
      {...props}
    />
  );
});

