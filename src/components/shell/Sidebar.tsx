"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  BookOpen,
  Briefcase,
  Compass,
  LayoutDashboard,
  User,
  Timer,
  Gamepad2,
  Search,
  FileText,
} from "lucide-react";
import { cn } from "@/utils/cn";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chatbot", label: "Chatbot", icon: Bot },
  { href: "/interview", label: "Interview", icon: Briefcase },
  { href: "/jobs", label: "Job Search", icon: Search },
  { href: "/resume-analyzer", label: "Resume Analyzer", icon: FileText },
  { href: "/study", label: "Study Material", icon: BookOpen },
  { href: "/roadmap", label: "Roadmap", icon: Compass },
  { href: "/focus", label: "Focus Mode", icon: Timer },
  { href: "/relax", label: "Relax Mode", icon: Gamepad2 },
  { href: "/profile", label: "Profile", icon: User },
] as const;

export function Sidebar({ collapsed }: { collapsed?: boolean }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "h-[calc(100dvh-24px)] w-72 shrink-0 rounded-3xl border border-[color:var(--oscar-border)] bg-white/50 p-3 backdrop-blur-xl",
        "dark:bg-white/5",
        collapsed && "w-[72px]",
      )}
    >
      <div className="flex items-center gap-3 px-3 py-3">
        <div className="h-10 w-10 rounded-2xl bg-[linear-gradient(135deg,var(--oscar-primary-from),var(--oscar-primary-to))] shadow-lg shadow-indigo-500/20" />
        {!collapsed ? (
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight text-[color:var(--oscar-fg)]">
              OSCAR
            </div>
            <div className="text-xs text-[color:var(--oscar-muted)]">
              Career Advisor
            </div>
          </div>
        ) : null}
      </div>

      <nav className="mt-2 flex flex-col gap-1">
        {nav.map((item) => {
          const active =
            pathname === item.href || pathname?.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition",
                active
                  ? "bg-white/70 text-[color:var(--oscar-fg)] shadow-[0_10px_25px_rgba(2,6,23,0.12)] dark:bg-white/12 dark:text-white dark:shadow-[0_10px_25px_rgba(0,0,0,0.18)]"
                  : "text-[color:var(--oscar-muted)] hover:bg-white/60 hover:text-[color:var(--oscar-fg)] dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white",
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="h-4.5 w-4.5 opacity-90" />
              {!collapsed ? (
                <span className="truncate">{item.label}</span>
              ) : null}
              {!collapsed ? (
                <span
                  className={cn(
                    "ml-auto h-1.5 w-1.5 rounded-full bg-transparent transition",
                    active &&
                      "bg-[linear-gradient(90deg,var(--oscar-primary-from),var(--oscar-primary-to))]",
                  )}
                />
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-3 pb-3 pt-4">
        <div className="rounded-2xl border border-[color:var(--oscar-border)] bg-white/50 p-3 text-xs text-[color:var(--oscar-muted)] dark:bg-white/5 dark:text-white/70">
          <div className="font-semibold text-[color:var(--oscar-fg)] dark:text-white/90">
            Tip
          </div>
          <div className="mt-1 leading-relaxed">
            Start with Roadmap, then practice Interview, and save progress in
            Profile.
          </div>
        </div>
      </div>
    </aside>
  );
}

