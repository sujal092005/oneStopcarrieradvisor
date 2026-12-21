"use client";

import Link from "next/link";
import { Sparkles, Bot, Briefcase, Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useOnboarding } from "@/hooks/useOnboarding";

export default function GetStartedPage() {
  const { state, save } = useOnboarding();

  return (
    <div className="oscar-grid flex-1">
      <main className="mx-auto w-full max-w-6xl px-6 py-14">
        <GlassCard className="p-8 md:p-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--oscar-border)] bg-white/40 px-3 py-1 text-xs font-semibold text-[color:var(--oscar-muted)] dark:bg-white/10">
            <Sparkles className="h-3.5 w-3.5" /> Welcome to OSCAR
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[color:var(--oscar-fg)] md:text-5xl">
            Get started with your career journey
          </h1>
          <p className="mt-3 max-w-2xl text-[color:var(--oscar-muted)]">
            OSCAR helps you chat, practice interviews, generate roadmaps, and
            learn with a premium workflow.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <GlassCard className="p-5">
              <Bot className="h-5 w-5 text-indigo-400" />
              <div className="mt-3 font-semibold text-[color:var(--oscar-fg)]">
                Offline AI Chatbot
              </div>
            </GlassCard>
            <GlassCard className="p-5">
              <Briefcase className="h-5 w-5 text-indigo-400" />
              <div className="mt-3 font-semibold text-[color:var(--oscar-fg)]">
                Interview Practice
              </div>
            </GlassCard>
            <GlassCard className="p-5">
              <Compass className="h-5 w-5 text-indigo-400" />
              <div className="mt-3 font-semibold text-[color:var(--oscar-fg)]">
                Roadmap Generator
              </div>
            </GlassCard>
          </div>

          <div className="mt-8">
            <Link href="/login">
              <Button
                variant="primary"
                size="lg"
                onClick={() => save({ ...state, started: true })}
              >
                Get Started
              </Button>
            </Link>
          </div>
        </GlassCard>
      </main>
    </div>
  );
}

