import type { ReactNode } from "react";

type AlertTone = "info" | "warning" | "error" | "success";

const TONE_CLASSES: Record<AlertTone, string> = {
  info: "border-zinc-800 bg-zinc-900 text-zinc-400",
  warning: "border-amber-500/40 bg-amber-500/10 text-amber-200",
  error: "border-rose-500/40 bg-rose-500/10 text-rose-200",
  success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
};

interface AlertProps {
  children: ReactNode;
  tone?: AlertTone;
  className?: string;
}

export function Alert({ children, tone = "info", className = "" }: AlertProps) {
  return (
    <div className={`anim-fade-up rounded-lg border px-3 py-2 text-sm ${TONE_CLASSES[tone]} ${className}`}>
      {children}
    </div>
  );
}
