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
      className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-3 text-base text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 ${inputClassName}`}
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
