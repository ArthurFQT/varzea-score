import type { ReactNode } from "react";

type BadgeTone = "live" | "finished" | "scheduled" | "neutral" | "success" | "warning";

const TONE_CLASSES: Record<BadgeTone, string> = {
  live: "border-[var(--danger)]/30 bg-[var(--danger)]/15 text-[var(--danger)]",
  finished: "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]",
  scheduled: "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-soft)]",
  neutral: "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-soft)]",
  success: "border-[var(--brand)]/40 bg-[var(--brand)]/10 text-[var(--brand)]",
  warning: "border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]",
};

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", children, className = "" }: BadgeProps) {
  const isStamp = tone === "live";

  return (
    <span
      className={`items-center gap-1.5 border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
        isStamp ? "stamp rounded-md" : "inline-flex rounded-full"
      } ${TONE_CLASSES[tone]} ${className}`}
    >
      {isStamp && <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-[var(--danger)]" />}
      {children}
    </span>
  );
}
