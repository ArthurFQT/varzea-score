import { Logo } from "./Logo";

interface WordmarkProps {
  /** Altura da caixa do símbolo em px; o texto acompanha. */
  size?: number;
  className?: string;
}

/**
 * Marca por extenso: flâmula dentro de uma placa, mais "VárzeaScore" em Teko.
 * A placa dá peso ao símbolo em fundos claros, onde um glifo verde sozinho
 * some. Usada onde a marca se apresenta (login, landing); no cabeçalho do app,
 * que já é uma faixa cheia, o símbolo vai sozinho.
 */
export function Wordmark({ size = 44, className = "" }: WordmarkProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span
        className="grid shrink-0 place-items-center rounded-lg bg-[var(--brand)] text-[var(--brand-ink)]"
        style={{ width: size, height: size }}
      >
        <Logo size={Math.round(size * 0.58)} />
      </span>
      <span
        className="font-[var(--font-display)] font-bold uppercase leading-none tracking-tight"
        style={{ fontSize: Math.round(size * 0.86) }}
      >
        VárzeaScore
      </span>
    </div>
  );
}
