import type { ReactNode } from "react";

interface ScreenHeadlineProps {
  eyebrow: string;
  title: string;
  action?: ReactNode;
  className?: string;
}

export function ScreenHeadline({ eyebrow, title, action, className = "" }: ScreenHeadlineProps) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand)]">{eyebrow}</p>
        <h2 className="mt-1 font-[var(--font-display)] text-5xl font-bold uppercase leading-[0.9] tracking-tight sm:text-7xl">{title}</h2>
      </div>
      {action && <div className="shrink-0 pb-1">{action}</div>}
    </div>
  );
}
