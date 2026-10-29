import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "md" | "sm";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-[var(--brand)] text-[var(--brand-ink)] shadow-sm shadow-black/20 hover:brightness-110",
  secondary: "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:brightness-110",
  ghost: "text-[var(--ink-soft)] hover:bg-[var(--surface)] hover:text-[var(--ink)]",
  danger: "bg-[var(--danger)] text-[var(--danger-ink)] hover:brightness-110",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-11 px-4 py-3 text-sm",
  sm: "min-h-9 px-3 py-2 text-xs",
};

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  fullWidth?: boolean;
  className?: string;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  fullWidth = false,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
