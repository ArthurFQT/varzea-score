import { Check, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { ClaimablePlayer } from "../../types/player";
import { normalize } from "../../utils/normalize";

export const NOT_LISTED = "__not_listed__";

interface PlayerPickerProps {
  players: ClaimablePlayer[];
  value: string;
  onChange: (value: string) => void;
}

/**
 * Escolha do próprio nome entre os jogadores que já existem no banco.
 *
 * Era um `<select>` com dezenas de opções, que no celular vira uma roleta
 * sem busca. Aqui a busca é o campo principal e usa `normalize`, a mesma
 * função que casa nomes no resto do app, então "italo" acha "Ítalo".
 */
export function PlayerPicker({ players, value, onChange }: PlayerPickerProps) {
  const [query, setQuery] = useState("");

  const matches = useMemo(() => {
    const term = normalize(query);
    if (!term) return players;
    return players.filter((player) => normalize(player.name).includes(term));
  }, [players, query]);

  const selected = players.find((player) => player.key === value);

  if (selected) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--brand)] bg-[var(--brand)]/10 px-3 py-3">
        <span className="flex min-w-0 items-center gap-2">
          <Check size={16} className="shrink-0 text-[var(--brand)]" aria-hidden="true" />
          <span className="truncate font-semibold">{selected.name}</span>
        </span>
        <button
          type="button"
          onClick={() => onChange("")}
          className="shrink-0 text-xs font-semibold text-[var(--ink-soft)] underline underline-offset-2 hover:text-[var(--ink)]"
        >
          Trocar
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]">
      <div className="flex items-center gap-2 border-b border-[var(--border)] px-3">
        <Search size={15} className="shrink-0 text-[var(--ink-soft)]" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Procure seu nome"
          aria-label="Procure seu nome na lista"
          className="w-full bg-transparent py-3 text-base text-[var(--ink)] focus:outline-none"
        />
      </div>

      <ul className="max-h-52 overflow-y-auto overscroll-contain">
        {matches.map((player) => (
          <li key={player.key}>
            <button
              type="button"
              onClick={() => onChange(player.key)}
              className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--surface)] focus:bg-[var(--surface)] focus:outline-none"
            >
              <span className="truncate">{player.name}</span>
              {player.preferredPosition === "goalkeeper" && (
                <span className="shrink-0 text-[11px] text-[var(--ink-soft)]">goleiro</span>
              )}
            </button>
          </li>
        ))}
        {matches.length === 0 && (
          <li className="px-3 py-3 text-sm text-[var(--ink-soft)]">
            Ninguém com esse nome na lista. Siga como jogador novo abaixo.
          </li>
        )}
      </ul>

      <button
        type="button"
        onClick={() => onChange(NOT_LISTED)}
        className="w-full border-t border-[var(--border)] px-3 py-3 text-left text-sm font-semibold text-[var(--brand)] hover:bg-[var(--surface)]"
      >
        Não estou na lista, sou novo
      </button>
    </div>
  );
}
