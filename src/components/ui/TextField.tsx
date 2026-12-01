import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  label?: string;
  className?: string;
  inputClassName?: string;
}

export function TextField({ label, className = "", inputClassName = "", ...rest }: TextFieldProps) {
  const input = (
    <input
      {...rest}
      className={`w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-3 text-base text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${inputClassName}`}
    />
  );

  if (!label) return <div className={className}>{input}</div>;

  return (
    <label className={`block text-xs text-[var(--ink-soft)] ${className}`}>
      {label}
      <div className="mt-1">{input}</div>
    </label>
  );
}
