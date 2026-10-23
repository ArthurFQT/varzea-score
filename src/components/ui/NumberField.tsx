interface NumberFieldProps {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  ariaLabel?: string;
}

export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  disabled = false,
  className = "",
  inputClassName = "",
  ariaLabel,
}: NumberFieldProps) {
  const input = (
    <input
      type="number"
      aria-label={ariaLabel || label}
      value={value}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value) || 0)}
      className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-3 text-base text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 disabled:opacity-60 ${inputClassName}`}
    />
  );

  if (!label) return <div className={className}>{input}</div>;

  return (
    <label className={`block text-xs text-zinc-500 ${className}`}>
      {label}
      <div className="mt-1">{input}</div>
    </label>
  );
}
