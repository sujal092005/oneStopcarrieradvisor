import { cn } from "@/utils/cn";

export function ProgressBar({
  value,
  className,
}: {
  value: number; // 0..1
  className?: string;
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div
      className={cn(
        "h-2 w-full rounded-full bg-white/10 ring-1 ring-white/10",
        className,
      )}
      aria-label="progress"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      role="progressbar"
    >
      <div
        className="h-full rounded-full bg-[linear-gradient(90deg,var(--oscar-primary-from),var(--oscar-primary-to))]"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

