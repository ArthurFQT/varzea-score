import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type SectionHeaderTone = "emerald" | "sky" | "amber";

const TONE_CLASSES: Record<SectionHeaderTone, string> = {
  emerald: "border-[var(--brand)]/20 bg-[var(--brand)]/10 text-[var(--brand)]",
  sky: "border-[var(--info)]/20 bg-[var(--info)]/10 text-[var(--info)]",
  amber: "border-[var(--accent)]/20 bg-[var(--accent)]/10 text-[var(--accent)]",
};

interface SectionHeaderProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  tone?: SectionHeaderTone;
  className?: string;
}

export function SectionHeader({ icon: Icon, title, subtitle, action, tone = "emerald", className = "" }: SectionHeaderProps) {
  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <div className="flex min-w-0 items-center gap-2.5">
        <div className={`shape-pennant grid size-8 shrink-0 place-items-center border ${TONE_CLASSES[tone]}`} style={{ ["--pennant-notch" as string]: "6px" }}>
          <Icon size={16} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[var(--ink)]">{title}</h2>
          {subtitle && <p className="truncate text-xs text-[var(--ink-soft)]">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
