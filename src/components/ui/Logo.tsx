interface LogoProps {
  size?: number;
  className?: string;
  title?: string;
}

/**
 * A marca é uma flâmula de escanteio: mastro e galhardete com rabo de
 * andorinha, cujo entalhe forma o V de Várzea.
 *
 * Preenchimento sólido em `currentColor`, sem traço e sem gradiente, por três
 * motivos: sobrevive a 16px no favicon, herda a cor de onde for usada (claro e
 * escuro), e é rasterizada nos cards de compartilhamento, onde gradiente de
 * SVG não acompanha a escala do canvas.
 */
export function Logo({ size = 24, className, title = "VárzeaScore" }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      role="img"
      aria-label={title}
    >
      <rect x="4.2" y="2.4" width="2.1" height="19.2" rx="1.05" />
      <path d="M6.9 3.8 20.4 6.7 14.8 9.6 20.4 12.5 6.9 15.4 Z" />
    </svg>
  );
}
