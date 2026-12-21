"use client";

import * as React from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

function format(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function FocusPage() {
  const [mode, setMode] = React.useState<"focus" | "break">("focus");
  const [running, setRunning] = React.useState(false);
  const [seconds, setSeconds] = React.useState(25 * 60);

  const total = mode === "focus" ? 25 * 60 : 5 * 60;
  const frac = Math.max(0, Math.min(1, seconds / total));
  const deg = Math.round(frac * 360);

  React.useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);

  React.useEffect(() => {
    if (seconds > 0) return;
    setRunning(false);
    const next = mode === "focus" ? "break" : "focus";
    setMode(next);
    setSeconds(next === "focus" ? 25 * 60 : 5 * 60);
  }, [seconds, mode]);

  function reset() {
    setRunning(false);
    setMode("focus");
    setSeconds(25 * 60);
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Focus Mode"
        subtitle="Minimal Pomodoro timer with smooth motion and a distraction-free UI."
      />

      <div className="mx-auto w-full max-w-3xl">
        <GlassCard className="p-8 md:p-10">
          <div className="text-center">
            <div
              className={cn(
                "mx-auto grid h-48 w-48 place-items-center rounded-full",
              )}
              style={{
                background: `conic-gradient(from 180deg, rgba(79,70,229,0.95) ${deg}deg, rgba(255,255,255,0.12) 0deg)`,
              }}
            >
              <div className="grid h-[168px] w-[168px] place-items-center rounded-full bg-[color:var(--oscar-bg)]">
                <div>
                  <div className="text-xs font-semibold tracking-wide text-[color:var(--oscar-muted)]">
                    {mode === "focus" ? "FOCUS" : "BREAK"}
                  </div>
                  <div className="mt-2 text-5xl font-bold tracking-tight text-[color:var(--oscar-fg)]">
                    {format(seconds)}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="primary"
                onClick={() => setRunning((r) => !r)}
              >
                {running ? (
                  <>
                    <Pause className="h-4 w-4" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> Start
                  </>
                )}
              </Button>
              <Button variant="secondary" onClick={reset}>
                <RotateCcw className="h-4 w-4" /> Reset
              </Button>
            </div>

            <div className="mt-6 text-sm text-white/60">
              Tip: write your “next 3 actions” before pressing Start.
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

