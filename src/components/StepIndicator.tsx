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
                  ? "border-emerald-500 bg-emerald-500 text-zinc-950"
                  : i < currentIndex
                  ? "border-emerald-700 bg-emerald-950 text-emerald-400"
                  : "border-zinc-700 text-zinc-600"
              }`}
            >
              {i < currentIndex ? <Check size={12} /> : i + 1}
            </div>
            <span className={`hidden text-xs transition-colors duration-300 sm:inline ${i === currentIndex ? "font-medium text-zinc-100" : "text-zinc-600"}`}>
              {LABELS[step]}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div className="h-px w-3 overflow-hidden bg-zinc-800 sm:w-6">
              <div
                className="h-full bg-emerald-700 transition-transform duration-500 ease-out"
                style={{ transform: i < currentIndex ? "scaleX(1)" : "scaleX(0)", transformOrigin: "left" }}
              />
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}
