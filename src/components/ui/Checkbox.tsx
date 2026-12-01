import { useEffect, useRef, type ReactNode } from "react";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  description?: string;
  /**
   * Parte marcada, parte não. Só existe como propriedade do elemento — HTML
   * não tem atributo para isso —, por isso o ref.
   */
  indeterminate?: boolean;
  /** Drop the bordered row background, for inline placement next to other fields. */
  bare?: boolean;
  className?: string;
}

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  indeterminate = false,
  bare = false,
  className = "",
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Sincroniza com o DOM, que é sistema externo: não há como expressar
  // "indeterminado" em JSX.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg text-sm text-[var(--ink)] ${
        bare ? "py-2" : "border border-[var(--border)] bg-[var(--bg)] px-3 py-3"
      } ${className}`}
    >
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 shrink-0 accent-[var(--brand)]"
      />
      <span className="min-w-0">
        <span className="block">{label}</span>
        {description && <span className="block text-xs text-[var(--ink-soft)]">{description}</span>}
      </span>
    </label>
  );
}
