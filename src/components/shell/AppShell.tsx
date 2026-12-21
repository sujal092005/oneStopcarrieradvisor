"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Menu } from "lucide-react";
import { Sidebar } from "@/components/shell/Sidebar";
import { Topbar } from "@/components/shell/Topbar";
import { cn } from "@/utils/cn";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileNav, setMobileNav] = React.useState(false);
  const isDashboard = pathname === "/dashboard";
  const standaloneTitle =
    pathname?.split("/").filter(Boolean).at(-1)?.replace("-", " ") ?? "feature";

  React.useEffect(() => {
    setMobileNav(false);
  }, [pathname]);

  return (
    <div className="oscar-grid flex-1">
      <div
        className={cn(
          "mx-auto flex w-full gap-4 p-3 md:p-6",
          isDashboard ? "max-w-[1400px]" : "max-w-6xl",
        )}
      >
        {isDashboard ? (
          <div className="hidden md:block">
            <Sidebar />
          </div>
        ) : null}

        {/* Mobile sidebar overlay */}
        {isDashboard ? (
          <AnimatePresence>
            {mobileNav ? (
              <motion.div
                className="fixed inset-0 z-50 md:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <button
                  className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                  onClick={() => setMobileNav(false)}
                  aria-label="Close menu"
                />
                <motion.div
                  className="absolute left-3 top-3"
                  initial={{ x: -16, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -16, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                >
                  <Sidebar />
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        ) : null}

        <div className="min-w-0 flex-1">
          {isDashboard ? (
            <div className="mb-4 flex items-center gap-3">
              <button
                className={cn(
                  "inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[color:var(--oscar-border)] bg-white/60 backdrop-blur-xl dark:bg-white/8",
                  "text-[color:var(--oscar-fg)] transition hover:bg-white/70 dark:text-white/85 dark:hover:bg-white/12 md:hidden",
                )}
                onClick={() => setMobileNav(true)}
                aria-label="Open menu"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
              <div className="min-w-0 flex-1">
                <Topbar />
              </div>
            </div>
          ) : (
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-[color:var(--oscar-border)] bg-white/60 px-4 py-3 backdrop-blur-xl dark:bg-white/8">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-[color:var(--oscar-border)] bg-white/60 px-3 py-2 text-sm font-semibold text-[color:var(--oscar-fg)] transition hover:bg-white/75 dark:bg-white/10"
              >
                <ArrowLeft className="h-4 w-4" />
                Dashboard
              </Link>
              <div className="text-sm font-semibold capitalize text-[color:var(--oscar-fg)]">
                {standaloneTitle}
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.main
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="min-h-[calc(100dvh-130px)]"
            >
              {children}
            </motion.main>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

