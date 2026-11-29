import { useState } from "react";
import type { Club } from "../../types/club";

interface ClubCrestProps {
  club: Pick<Club, "name" | "shortName" | "crest" | "primaryColor"> | null;
  size?: number;
  className?: string;
}

/** Iniciais como escudo de reserva: duas letras, que é o que cabe num círculo pequeno. */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * O escudo do clube, com reserva para quem não tem um.
 *
 * Nunca deixa o espaço vazio: buraco na tabela de classificação lê como erro
 * de carregamento, enquanto as iniciais na cor do clube leem como time.
 */
export function ClubCrest({ club, size = 28, className = "" }: ClubCrestProps) {
  // Escudo que o navegador não consegue decodificar cai nas iniciais. Sem
  // isso o alt text aparece cru no meio da tabela e lê como app quebrado.
  // Guarda qual escudo falhou, em vez de um booleano: trocar de escudo volta
  // a tentar sozinho, sem efeito para resetar.
  const [brokenCrest, setBrokenCrest] = useState<string | null>(null);
  const broken = Boolean(club?.crest) && brokenCrest === club?.crest;

  const style = { width: size, height: size } as const;

  if (club?.crest && !broken) {
    return (
      <img
        src={club.crest}
        alt={`Escudo do ${club.name}`}
        width={size}
        height={size}
        className={`shrink-0 rounded-full object-cover ${className}`}
        style={style}
        onError={() => setBrokenCrest(club.crest)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full border border-[var(--border)] font-bold ${className}`}
      style={{ ...style, background: club?.primaryColor ?? "var(--surface)", fontSize: Math.round(size * 0.38) }}
    >
      {club ? initials(club.shortName || club.name) : "?"}
    </span>
  );
}
