import type { ReactNode } from "react";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  description?: string;
  /** Drop the bordered row background, for inline placement next to other fields. */
  bare?: boolean;
  className?: string;
}

export function Checkbox({ checked, onChange, label, description, bare = false, className = "" }: CheckboxProps) {
  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg text-sm text-zinc-300 ${
        bare ? "py-2" : "border border-zinc-800 bg-zinc-950 px-3 py-3"
      } ${className}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 shrink-0 accent-emerald-500"
      />
      <span className="min-w-0">
        <span className="block">{label}</span>
        {description && <span className="block text-xs text-zinc-500">{description}</span>}
      </span>
    </label>
  );
}
