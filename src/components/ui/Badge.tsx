import type { ReactNode } from "react";

type BadgeTone = "live" | "finished" | "scheduled" | "neutral" | "success" | "warning";

const TONE_CLASSES: Record<BadgeTone, string> = {
  live: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  finished: "border-zinc-700 bg-zinc-800/80 text-zinc-300",
  scheduled: "border-zinc-800 bg-zinc-900 text-zinc-500",
  neutral: "border-zinc-800 bg-zinc-900 text-zinc-400",
  success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  warning: "border-amber-500/40 bg-amber-500/10 text-amber-200",
};

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${TONE_CLASSES[tone]} ${className}`}
    >
      {tone === "live" && <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-emerald-400" />}
      {children}
    </span>
  );
}
