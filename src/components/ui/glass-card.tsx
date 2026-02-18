import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  gradient?: boolean;
}

export function GlassCard({
  children,
  className,
  gradient,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-white/20 bg-white/50 dark:bg-black/40 backdrop-blur-xl shadow-sm transition-all hover:shadow-md",
        gradient &&
          "bg-gradient-to-br from-white/60 to-white/30 dark:from-white/5 dark:to-transparent",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
