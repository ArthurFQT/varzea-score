import type { FormHTMLAttributes, HTMLAttributes, ReactNode } from "react";

type CardPadding = "none" | "sm" | "md";

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: "",
  sm: "p-3",
  md: "p-4 sm:p-5",
};

interface CardOwnProps {
  children: ReactNode;
  padding?: CardPadding;
  hoverable?: boolean;
  className?: string;
}

type CardProps =
  | ({ as?: "div" } & CardOwnProps & Omit<HTMLAttributes<HTMLDivElement>, keyof CardOwnProps>)
  | ({ as: "form" } & CardOwnProps & Omit<FormHTMLAttributes<HTMLFormElement>, keyof CardOwnProps>);

export function Card({ children, padding = "md", hoverable = false, className = "", as = "div", ...rest }: CardProps) {
  const sharedClassName = `app-card rounded-2xl ${PADDING_CLASSES[padding]} ${
    hoverable ? "transition-transform duration-200 sm:hover:-translate-y-0.5 sm:hover:shadow-xl sm:hover:shadow-black/20" : ""
  } ${className}`;

  if (as === "form") {
    return (
      <form className={sharedClassName} {...(rest as FormHTMLAttributes<HTMLFormElement>)}>
        {children}
      </form>
    );
  }

  return (
    <div className={sharedClassName} {...(rest as HTMLAttributes<HTMLDivElement>)}>
      {children}
    </div>
  );
}
