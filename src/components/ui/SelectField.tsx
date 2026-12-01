import { ChevronDown } from "lucide-react";

interface SelectOption {
  label: string;
  value: string | number;
}

interface SelectFieldProps {
  label?: string;
  value: string | number;
  options: SelectOption[];
  onChange: (value: string) => void;
  className?: string;
  selectClassName?: string;
  ariaLabel?: string;
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  className = "",
  selectClassName = "",
  ariaLabel,
}: SelectFieldProps) {
  const select = (
    <div className="relative">
      <select
        aria-label={ariaLabel || label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-3 pr-10 text-base text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${selectClassName}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-soft)]" />
    </div>
  );

  if (!label) return <div className={className}>{select}</div>;

  return (
    <label className={`block text-xs text-[var(--ink-soft)] ${className}`}>
      {label}
      <div className="mt-1">{select}</div>
    </label>
  );
}
