import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type SectionHeaderTone = "emerald" | "sky" | "amber";

const TONE_CLASSES: Record<SectionHeaderTone, string> = {
  emerald: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  sky: "border-sky-500/20 bg-sky-500/10 text-sky-400",
  amber: "border-amber-500/20 bg-amber-500/10 text-amber-400",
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
        <div className={`grid size-8 shrink-0 place-items-center rounded-lg border ${TONE_CLASSES[tone]}`}>
          <Icon size={16} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-zinc-100">{title}</h2>
          {subtitle && <p className="truncate text-xs text-zinc-500">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
