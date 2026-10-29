import { Star } from "lucide-react";
import type { Stars } from "../types/player";

interface StarPickerProps {
  value: Stars | null | undefined;
  onChange: (value: Stars) => void;
}

export function StarPicker({ value, onChange }: StarPickerProps) {
  return (
    <div className="flex gap-1">
      {([1, 2, 3, 4, 5] as Stars[]).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className="p-0.5 transition-transform hover:scale-110 active:scale-95"
          aria-label={`${n} estrela${n > 1 ? "s" : ""}`}
        >
          <Star
            size={22}
            key={`${n}-${value && n <= value}`}
            className={value && n <= value ? "anim-pop fill-[var(--accent)] text-[var(--accent)]" : "text-[var(--ink-soft)]/60"}
          />
        </button>
      ))}
    </div>
  );
}
