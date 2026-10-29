import type { ReactNode } from "react";

type AlertTone = "info" | "warning" | "error" | "success";

const TONE_CLASSES: Record<AlertTone, string> = {
  info: "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-soft)]",
  warning: "border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]",
  error: "border-[var(--danger)]/40 bg-[var(--danger)]/10 text-[var(--danger)]",
  success: "border-[var(--brand)]/40 bg-[var(--brand)]/10 text-[var(--brand)]",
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
