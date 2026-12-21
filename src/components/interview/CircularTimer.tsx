"use client";

import { cn } from "@/utils/cn";

export function CircularTimer({
  totalSeconds,
  remainingSeconds,
  className,
}: {
  totalSeconds: number;
  remainingSeconds: number;
  className?: string;
}) {
  const frac =
    totalSeconds <= 0 ? 0 : Math.max(0, Math.min(1, remainingSeconds / totalSeconds));
  const deg = Math.round(frac * 360);

  return (
    <div
      className={cn(
        "relative grid h-24 w-24 place-items-center rounded-full",
        className,
      )}
      style={{
        background: `conic-gradient(from 180deg, rgba(79,70,229,0.95) ${deg}deg, rgba(255,255,255,0.12) 0deg)`,
      }}
      aria-label="Timer"
    >
      <div className="grid h-[86px] w-[86px] place-items-center rounded-full bg-[color:var(--oscar-bg)] text-center">
        <div>
          <div className="text-xl font-bold text-[color:var(--oscar-fg)]">
            {remainingSeconds}
          </div>
          <div className="text-[10px] font-semibold text-[color:var(--oscar-muted)]">
            sec
          </div>
        </div>
      </div>
    </div>
  );
}

