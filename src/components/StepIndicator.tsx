import { Check } from "lucide-react";
import { Fragment } from "react";
import type { Step } from "../types/player";
import { STEPS } from "../types/player";

const LABELS: Record<Step, string> = {
  paste: "Colar lista",
  review: "Conferir",
  ratings: "Notas",
  teams: "Times",
};

export function StepIndicator({ current }: { current: Step }) {
  const currentIndex = STEPS.indexOf(current);

  return (
    <div className="mb-1 flex items-center gap-1.5">
      {STEPS.map((step, i) => (
        <Fragment key={step}>
          <div className="flex items-center gap-1.5">
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold transition-colors duration-300 ${
                i === currentIndex
                  ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]"
                  : i < currentIndex
                  ? "border-[var(--brand)]/60 bg-[var(--brand)]/15 text-[var(--brand)]"
                  : "border-[var(--border)] text-[var(--ink-soft)]"
              }`}
            >
              {i < currentIndex ? <Check size={12} /> : i + 1}
            </div>
            <span className={`hidden text-xs transition-colors duration-300 sm:inline ${i === currentIndex ? "font-medium text-[var(--ink)]" : "text-[var(--ink-soft)]"}`}>
              {LABELS[step]}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div className="h-px w-3 overflow-hidden bg-[var(--border)] sm:w-6">
              <div
                className="h-full bg-[var(--brand)] transition-transform duration-500 ease-out"
                style={{ transform: i < currentIndex ? "scaleX(1)" : "scaleX(0)", transformOrigin: "left" }}
              />
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}
