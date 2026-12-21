"use client";

import Link from "next/link";
import { ArrowRight, Bot, Compass, Briefcase } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { useUser } from "@/hooks/useUser";
import { useStats } from "@/hooks/useStats";
import { useOnboarding } from "@/hooks/useOnboarding";

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <GlassCard className="p-4">
      <div className="text-xs font-semibold text-[color:var(--oscar-muted)]">
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-[color:var(--oscar-fg)]">
        {value}
      </div>
      {hint ? (
        <div className="mt-1 text-xs text-[color:var(--oscar-muted)]">
          {hint}
        </div>
      ) : null}
    </GlassCard>
  );
}

export default function DashboardPage() {
  const { user } = useUser();
  const { stats } = useStats();
  const { state } = useOnboarding();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`Welcome back, ${user.name}`}
        subtitle={`Your career workspace for ${state.career || "your chosen path"} — roadmap, interviews, study, and AI guidance.`}
        right={
          <Link href="/roadmap">
            <Button variant="primary">
              Generate roadmap <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Stat
          label="Interview score"
          value={`${Math.round(stats.interviewScoreAvg)}%`}
          hint="Average across recent sessions"
        />
        <Stat
          label="Videos watched"
          value={`${stats.videosWatched}`}
          hint="Keeps increasing as you watch"
        />
        <GlassCard className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[color:var(--oscar-muted)]">
                Roadmap progress
              </div>
              <div className="mt-2 text-2xl font-bold tracking-tight text-[color:var(--oscar-fg)]">
                {Math.round(stats.roadmapProgress * 100)}%
              </div>
            </div>
            <div className="rounded-2xl border border-[color:var(--oscar-border)] bg-white/40 px-3 py-2 text-xs font-semibold text-[color:var(--oscar-muted)] dark:bg-white/5 dark:text-white/70">
              {Math.max(1, Math.round(stats.roadmapProgress * 12))}/12
            </div>
          </div>
          <div className="mt-3">
            <ProgressBar value={stats.roadmapProgress} />
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-[color:var(--oscar-fg)]">
                Continue learning
              </div>
              <div className="mt-1 text-sm text-[color:var(--oscar-muted)]">
                Pick a video, course, or article and keep your streak alive.
              </div>
            </div>
            <div className="hidden rounded-2xl bg-white/50 p-3 text-[color:var(--oscar-muted)] lg:block dark:bg-white/6 dark:text-white/70">
              <Compass className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <Link href="/study">
              <Button variant="secondary">
                Open study material <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-[color:var(--oscar-fg)]">
                Start interview
              </div>
              <div className="mt-1 text-sm text-[color:var(--oscar-muted)]">
                Practice with a timed, offline AI interviewer.
              </div>
            </div>
            <div className="hidden rounded-2xl bg-white/50 p-3 text-[color:var(--oscar-muted)] lg:block dark:bg-white/6 dark:text-white/70">
              <Briefcase className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <Link href="/interview">
              <Button variant="primary">
                Begin session <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-[color:var(--oscar-fg)]">
                Open chatbot
              </div>
              <div className="mt-1 text-sm text-[color:var(--oscar-muted)]">
                Ask OSCAR anything. It answers from a local knowledge base.
              </div>
            </div>
            <div className="hidden rounded-2xl bg-white/50 p-3 text-[color:var(--oscar-muted)] lg:block dark:bg-white/6 dark:text-white/70">
              <Bot className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <Link href="/chatbot">
              <Button variant="secondary">
                Chat now <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

