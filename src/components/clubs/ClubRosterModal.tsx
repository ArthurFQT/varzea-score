import { Check, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Club } from "../../types/club";
import type { PlayerAggregate } from "../../types/player";
import { getClubPlayers, saveClubPlayers } from "../../utils/clubApi";
import { normalize } from "../../utils/normalize";
import { loadPlayerStats } from "../../utils/playerStorage";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { ClubCrest } from "./ClubCrest";

interface ClubRosterModalProps {
  club: Club;
  onClose: () => void;
}

/**
 * Plantel do clube: quem pertence ao time, independente de sorteio.
 *
 * Mexer aqui não altera nada já jogado — `team_players` guarda quem entrou em
 * campo naquele sorteio e é tabela separada de propósito.
 */
export function ClubRosterModal({ club, onClose }: ClubRosterModalProps) {
  const [squad, setSquad] = useState<PlayerAggregate[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadPlayerStats(), getClubPlayers(club.id)])
      .then(([all, roster]) => {
        if (!active) return;
        setSquad(all);
        setSelected(roster.map((player) => player.key));
      })
      .catch(() => active && setError("Não deu para carregar o elenco."));
    return () => {
      active = false;
    };
  }, [club.id]);

  const visible = useMemo(() => {
    const term = normalize(query);
    const all = squad ?? [];
    const ranked = term ? all.filter((player) => normalize(player.name).includes(term)) : all;
    // Quem já está no plantel sobe para o topo, para conferir sem rolar.
    return [...ranked].sort((left, right) => {
      const leftIn = selected.includes(left.key) ? 0 : 1;
      const rightIn = selected.includes(right.key) ? 0 : 1;
      return leftIn - rightIn || left.name.localeCompare(right.name, "pt-BR");
    });
  }, [squad, query, selected]);

  function toggle(key: string) {
    setSelected((current) => (current.includes(key) ? current.filter((id) => id !== key) : [...current, key]));
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      await saveClubPlayers(club.id, selected);
      onClose();
    } catch {
      setError("Não deu para salvar o plantel.");
      setSaving(false);
    }
  }

  return (
    <Modal title={`Plantel do ${club.name}`} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <ClubCrest club={club} size={40} />
          <p className="text-sm text-[var(--ink-soft)]">
            {selected.length === 0 ? "Nenhum jogador ainda" : `${selected.length} no plantel`}
          </p>
        </div>

        <label className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3">
          <Search size={15} className="shrink-0 text-[var(--ink-soft)]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Procurar jogador"
            aria-label="Procurar jogador"
            className="w-full bg-transparent py-2.5 text-base text-[var(--ink)] focus:outline-none"
          />
        </label>

        {error && <Alert tone="error">{error}</Alert>}

        {squad === null ? (
          <p className="text-sm text-[var(--ink-soft)]">Carregando...</p>
        ) : (
          <ul className="max-h-64 divide-y divide-dashed divide-[var(--border)] overflow-y-auto overscroll-contain rounded-lg border border-[var(--border)]">
            {visible.map((player) => {
              const inSquad = selected.includes(player.key);
              return (
                <li key={player.key}>
                  <button
                    type="button"
                    onClick={() => toggle(player.key)}
                    aria-pressed={inSquad}
                    className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--surface)] ${
                      inSquad ? "bg-[var(--brand)]/10" : ""
                    }`}
                  >
                    <span className="min-w-0 truncate">
                      <span className={inSquad ? "font-semibold" : ""}>{player.name}</span>
                      {player.preferredPosition === "goalkeeper" && (
                        <span className="ml-1.5 text-[11px] text-[var(--ink-soft)]">goleiro</span>
                      )}
                    </span>
                    {inSquad && <Check size={16} className="shrink-0 text-[var(--brand)]" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
            {visible.length === 0 && (
              <li className="px-3 py-6 text-center text-sm text-[var(--ink-soft)]">Ninguém com esse nome.</li>
            )}
          </ul>
        )}

        <div className="flex gap-2">
          <Button type="button" variant="secondary" fullWidth onClick={onClose}>
            Voltar
          </Button>
          <Button type="button" fullWidth disabled={saving} onClick={() => void save()}>
            {saving ? "Salvando..." : "Salvar plantel"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
