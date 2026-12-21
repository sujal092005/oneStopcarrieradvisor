import { cn } from "@/utils/cn";

export function PageHeader({
  title,
  subtitle,
  right,
  className,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex flex-wrap items-end gap-3", className)}>
      <div className="min-w-0">
        <div className="text-2xl font-bold tracking-tight text-[color:var(--oscar-fg)]">
          {title}
        </div>
        {subtitle ? (
          <div className="mt-1 text-sm text-[color:var(--oscar-muted)]">
            {subtitle}
          </div>
        ) : null}
      </div>
      {right ? <div className="ml-auto">{right}</div> : null}
    </div>
  );
}

