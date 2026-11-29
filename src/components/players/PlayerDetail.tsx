import { useEffect, useState } from "react";
import type { PlayerAggregate, PlayerHistoryEntry } from "../../types/player";
import { loadPlayerHistory } from "../../utils/playerStorage";
import { winRate } from "../../utils/playerRanking";
import { Modal } from "../ui/Modal";

interface PlayerDetailProps {
  player: PlayerAggregate;
  onClose: () => void;
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="text-center">
      <p className="font-[var(--font-display)] text-3xl font-bold leading-none">{value}</p>
      <p className="mt-1 text-[11px] uppercase tracking-wide text-[var(--ink-soft)]">{label}</p>
    </div>
  );
}

export function PlayerDetail({ player, onClose }: PlayerDetailProps) {
  const [history, setHistory] = useState<PlayerHistoryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadPlayerHistory(player.key)
      .then((entries) => active && setHistory(entries))
      .catch(() => active && setError("Não deu para carregar o histórico."));
    return () => {
      active = false;
    };
  }, [player.key]);

  return (
    <Modal title={player.name} onClose={onClose}>
      <div className="grid grid-cols-4 gap-2 border-b border-dashed border-[var(--border)] pb-4">
        <Stat label="Peladas" value={player.peladas} />
        <Stat label="Jogos" value={player.matches} />
        <Stat label="Gols" value={player.goals} />
        <Stat label="Assist." value={player.assists} />
      </div>

      <p className="py-3 text-sm text-[var(--ink-soft)]">
        {player.wins}V · {player.draws}E · {player.losses}D
        {player.matches > 0 && ` · ${Math.round(winRate(player) * 100)}% de aproveitamento`}
      </p>

      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}

      {history === null && !error && <p className="text-sm text-[var(--ink-soft)]">Carregando histórico...</p>}

      {history?.length === 0 && (
        <p className="text-sm text-[var(--ink-soft)]">Ainda não entrou em nenhum sorteio.</p>
      )}

      {history && history.length > 0 && (
        <ul className="divide-y divide-dashed divide-[var(--border)]">
          {history.map((entry) => (
            <li key={entry.drawEventId} className="flex items-start justify-between gap-3 py-2.5">
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{entry.title}</span>
                <span className="block text-xs text-[var(--ink-soft)]">
                  {new Date(entry.createdAt).toLocaleDateString("pt-BR")} · {entry.teamName}
                </span>
              </span>
              <span className="shrink-0 text-right font-[var(--font-mono)] text-xs text-[var(--ink-soft)]">
                <span className="block">
                  {entry.wins}V {entry.draws}E {entry.losses}D
                </span>
                <span className="block">
                  {entry.goals}G {entry.assists}A
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
