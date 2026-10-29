interface LogoProps {
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function Logo({ size = 24, strokeWidth = 2, className }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role="img"
      aria-label="VárzeaScore"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8.7 15.14 10.98 13.94 14.67 10.06 14.67 8.86 10.98 Z" />
      <path d="M12 8.7 12 3" />
      <path d="M15.14 10.98 20.56 9.22" />
      <path d="M13.94 14.67 17.29 19.28" />
      <path d="M10.06 14.67 6.71 19.28" />
      <path d="M8.86 10.98 3.44 9.22" />
    </svg>
  );
}
