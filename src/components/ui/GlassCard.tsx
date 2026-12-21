import { cn } from "@/utils/cn";

export function GlassCard({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("oscar-glass rounded-2xl p-5", className)} {...props}>
      {children}
    </div>
  );
}

