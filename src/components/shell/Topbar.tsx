"use client";

import * as React from "react";
import { Search, Sun, Moon, Sparkles } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/utils/cn";
import { useUser } from "@/hooks/useUser";

export function Topbar() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { user } = useUser();
  const [query, setQuery] = React.useState("");

  const isDark = (resolvedTheme ?? theme) === "dark";

  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 items-center gap-3 rounded-2xl border border-[color:var(--oscar-border)] bg-white/60 px-4 py-3 backdrop-blur-xl dark:bg-white/8">
        <Search className="h-4 w-4 text-[color:var(--oscar-muted)] dark:text-white/60" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search features, topics, or resources…"
          className="w-full bg-transparent text-sm text-[color:var(--oscar-fg)] outline-none placeholder:text-[color:var(--oscar-muted)] dark:text-white/90 dark:placeholder:text-white/45"
        />
        <div className="hidden items-center gap-1 rounded-full border border-[color:var(--oscar-border)] bg-white/50 px-2 py-1 text-xs text-[color:var(--oscar-muted)] md:flex dark:border-white/10 dark:bg-white/6 dark:text-white/60">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Smart</span>
        </div>
      </div>

      <button
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className={cn(
          "inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[color:var(--oscar-border)] bg-white/60 backdrop-blur-xl transition dark:bg-white/8",
          "hover:bg-white/70 dark:hover:bg-white/12 active:scale-[0.98]",
        )}
        aria-label="Toggle dark mode"
      >
        {isDark ? (
          <Sun className="h-4.5 w-4.5 text-[color:var(--oscar-fg)] dark:text-white/80" />
        ) : (
          <Moon className="h-4.5 w-4.5 text-[color:var(--oscar-fg)] dark:text-white/80" />
        )}
      </button>

      <div className="flex items-center gap-3 rounded-2xl border border-[color:var(--oscar-border)] bg-white/60 px-3 py-2 backdrop-blur-xl dark:bg-white/8">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--oscar-primary-from),var(--oscar-primary-to))] text-xs font-bold text-white shadow-lg shadow-indigo-500/20">
          {user.name?.slice(0, 1).toUpperCase()}
        </div>
        <div className="hidden leading-tight md:block">
          <div className="text-sm font-semibold text-[color:var(--oscar-fg)] dark:text-white">
            {user.name}
          </div>
          <div className="text-xs text-[color:var(--oscar-muted)] dark:text-white/60">
            Learner
          </div>
        </div>
      </div>
    </div>
  );
}

