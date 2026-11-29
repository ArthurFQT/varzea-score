export interface Club {
  id: string;
  name: string;
  /** Sigla para onde o nome inteiro não cabe: tabela, placar, overlay. */
  shortName: string | null;
  /** Data URI WebP, no máximo 64 KB. Nulo é legítimo: nem todo clube tem escudo. */
  crest: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
}

export interface ClubInput {
  name: string;
  shortName: string | null;
  crest: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
}
