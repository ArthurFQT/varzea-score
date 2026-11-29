import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { PlayerAggregate, Stars } from "../../types/player";
import { rankPlayers, winRate, type PlayerSort } from "../../utils/playerRanking";
import { loadPlayerStats, savePlayerStars } from "../../utils/playerStorage";
import { StarPicker } from "../StarPicker";
import { Alert } from "../ui/Alert";
import { Card } from "../ui/Card";
import { ScreenHeadline } from "../ui/ScreenHeadline";
import { PlayerDetail } from "./PlayerDetail";
import { PlayerHighlights } from "./PlayerHighlights";
import { PlayerTools } from "./PlayerTools";

const SORTS: { key: PlayerSort; label: string }[] = [
  { key: "name", label: "Nome" },
  { key: "stars", label: "Nota" },
  { key: "goals", label: "Gols" },
  { key: "assists", label: "Assist." },
  { key: "matches", label: "Jogos" },
  { key: "winRate", label: "Aproveit." },
];

export function PlayersScreen() {
  const [players, setPlayers] = useState<PlayerAggregate[] | null>(null);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<PlayerSort>("name");
  const [selected, setSelected] = useState<PlayerAggregate | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    loadPlayerStats()
      .then((list) => active && setPlayers(list))
      .catch(() => active && setError("Não deu para carregar o elenco."));
    return () => {
      active = false;
    };
  }, [reloadToken]);

  const visible = useMemo(() => rankPlayers(players ?? [], { query, sortBy }), [players, query, sortBy]);

  /** A nota é salva na hora; a lista se atualiza localmente para não recarregar tudo. */
  async function changeStars(key: string, stars: Stars) {
    setPlayers((current) => current?.map((player) => (player.key === key ? { ...player, stars } : player)) ?? null);
    try {
      await savePlayerStars(key, stars);
    } catch {
      setError("Não deu para salvar a nota. Recarregue a página.");
    }
  }

  return (
    <>
      <ScreenHeadline eyebrow="Quem joga" title="Elenco" className="mb-5" />

      {error && (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      )}

      {players === null ? (
        <p className="text-sm text-[var(--ink-soft)]">Carregando o elenco...</p>
      ) : (
        <>
          <PlayerHighlights players={players} />

          <PlayerTools players={players} onImported={() => setReloadToken((token) => token + 1)} />

          <div className="mb-4 flex flex-col gap-3">
            <label className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3">
              <Search size={15} className="shrink-0 text-[var(--ink-soft)]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Procurar jogador"
                aria-label="Procurar jogador"
                className="w-full bg-transparent py-3 text-base text-[var(--ink)] focus:outline-none"
              />
            </label>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ordenar por">
              {SORTS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSortBy(key)}
                  aria-pressed={sortBy === key}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    sortBy === key
                      ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]"
                      : "border-[var(--border)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <p className="mb-2 text-xs text-[var(--ink-soft)]">
            {visible.length} de {players.length} jogadores
          </p>

          <Card padding="none">
            <ul className="divide-y divide-dashed divide-[var(--border)]">
              {visible.map((player) => (
                <li key={player.key} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3">
                  <button
                    type="button"
                    onClick={() => setSelected(player)}
                    className="min-w-0 flex-1 text-left hover:underline"
                  >
                    <span className="block truncate font-semibold">{player.name}</span>
                    <span className="block text-xs text-[var(--ink-soft)]">
                      {player.matches === 0
                        ? "ainda não jogou"
                        : `${player.peladas} peladas · ${player.goals}G ${player.assists}A · ${Math.round(winRate(player) * 100)}%`}
                      {player.preferredPosition === "goalkeeper" && " · goleiro"}
                    </span>
                  </button>
                  <StarPicker value={player.stars} onChange={(stars) => void changeStars(player.key, stars)} />
                </li>
              ))}
              {visible.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-[var(--ink-soft)]">
                  Ninguém com esse nome no elenco.
                </li>
              )}
            </ul>
          </Card>
        </>
      )}

      {selected && <PlayerDetail player={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
