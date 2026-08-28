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
    <div className="flex items-center gap-1.5 mb-1">
      {STEPS.map((step, i) => (
        <Fragment key={step}>
          <div className="flex items-center gap-1.5">
            <div
              className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold border ${
                i === currentIndex
                  ? "bg-emerald-500 border-emerald-500 text-zinc-950"
                  : i < currentIndex
                  ? "bg-emerald-950 border-emerald-700 text-emerald-400"
                  : "border-zinc-700 text-zinc-600"
              }`}
            >
              {i < currentIndex ? <Check size={12} /> : i + 1}
            </div>
            <span className={`text-xs hidden sm:inline ${i === currentIndex ? "text-zinc-100 font-medium" : "text-zinc-600"}`}>
              {LABELS[step]}
            </span>
          </div>
          {i < STEPS.length - 1 && <div className={`w-3 sm:w-6 h-px ${i < currentIndex ? "bg-emerald-700" : "bg-zinc-800"}`} />}
        </Fragment>
      ))}
    </div>
  );
}
