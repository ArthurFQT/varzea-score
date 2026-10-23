import type { HTMLAttributes, ReactNode } from "react";

type CardPadding = "none" | "sm" | "md";

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: "",
  sm: "p-3",
  md: "p-4 sm:p-5",
};

interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "className"> {
  children: ReactNode;
  padding?: CardPadding;
  hoverable?: boolean;
  className?: string;
}

export function Card({ children, padding = "md", hoverable = false, className = "", ...rest }: CardProps) {
  return (
    <div
      className={`app-card rounded-2xl ${PADDING_CLASSES[padding]} ${hoverable ? "transition-transform duration-200 sm:hover:-translate-y-0.5 sm:hover:shadow-xl sm:hover:shadow-black/20" : ""} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
