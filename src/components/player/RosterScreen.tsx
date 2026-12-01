import { Shield, Users } from "lucide-react";
import { useEffect, useState } from "react";
import type { RosterPlayer } from "../../types/player";
import { getRoster } from "../../utils/rosterApi";
import { Alert } from "../ui/Alert";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";

export function RosterScreen() {
  const [roster, setRoster] = useState<RosterPlayer[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getRoster()
      .then((players) => {
        if (active) setRoster(players);
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar o elenco. Tente de novo em instantes.");
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card className="flex flex-col gap-4">
      <SectionHeader icon={Users} title="Elenco" subtitle="Quem já está no grupo" />

      {error && <Alert tone="error">{error}</Alert>}

      {!roster && !error && <p className="text-sm text-[var(--ink-soft)]">Carregando...</p>}

      {roster && roster.length === 0 && <p className="text-sm text-[var(--ink-soft)]">Nenhum jogador cadastrado ainda.</p>}

      {roster && roster.length > 0 && (
        <div className="anim-stagger divide-y divide-dashed divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          {roster.map((player) => (
            <div key={player.key} className="flex items-center justify-between gap-2 px-3 py-2.5">
              <span className="truncate text-sm">{player.name}</span>
              {player.preferredPosition === "goalkeeper" && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-soft)]">
                  <Shield size={12} aria-hidden="true" /> Goleiro
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
