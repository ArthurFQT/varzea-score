import { Shield, Target, Trophy, UserCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { MyPlayerProfile, PlayerHistoryResponse } from "../../types/player";
import { getMyPlayerHistory, getMyPlayerProfile } from "../../utils/authApi";
import { Alert } from "../ui/Alert";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2.5">
      <span className="font-[var(--font-mono)] text-lg font-bold text-[var(--ink)]">{value}</span>
      <span className="text-[10px] uppercase tracking-wide text-[var(--ink-soft)]">{label}</span>
    </div>
  );
}

export function PlayerProfileScreen() {
  const [profile, setProfile] = useState<MyPlayerProfile | null | undefined>(undefined);
  const [history, setHistory] = useState<PlayerHistoryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getMyPlayerProfile(), getMyPlayerHistory()])
      .then(([playerProfile, playerHistory]) => {
        if (!active) return;
        setProfile(playerProfile);
        setHistory(playerHistory);
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar seu perfil. Tente de novo em instantes.");
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) return <Alert tone="error">{error}</Alert>;

  if (profile === undefined) {
    return (
      <Card>
        <p className="text-sm text-[var(--ink-soft)]">Carregando...</p>
      </Card>
    );
  }

  if (profile === null) {
    return (
      <Card className="text-center text-sm text-[var(--ink-soft)]">
        Sua conta ainda não está vinculada a um perfil de jogador. Fale com o organizador da pelada.
      </Card>
    );
  }

  const summary = history?.summary;

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="shape-pennant grid size-11 shrink-0 place-items-center border border-[var(--brand)]/20 bg-[var(--brand)]/10 text-[var(--brand)]">
            <UserCircle2 size={22} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-[var(--font-display)] text-xl font-semibold">{profile.name}</p>
            <p className="inline-flex items-center gap-1 text-xs text-[var(--ink-soft)]">
              {profile.preferredPosition === "goalkeeper" ? (
                <>
                  <Shield size={12} aria-hidden="true" /> Goleiro
                </>
              ) : (
                "Linha"
              )}
            </p>
          </div>
        </div>

        {summary && (
          <div className="grid grid-cols-4 gap-2">
            <StatTile label="Peladas" value={summary.peladas} />
            <StatTile label="Jogos" value={summary.matches} />
            <StatTile label="Gols" value={summary.goals} />
            <StatTile label="Assist." value={summary.assists} />
          </div>
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <SectionHeader icon={Trophy} title="Histórico" subtitle="Peladas e torneios que você jogou" />

        {history && history.entries.length === 0 && (
          <p className="text-sm text-[var(--ink-soft)]">Você ainda não entrou em nenhuma pelada registrada.</p>
        )}

        {history && history.entries.length > 0 && (
          <div className="anim-stagger divide-y divide-dashed divide-[var(--border)]">
            {history.entries.map((entry) => (
              <div key={entry.drawEventId} className="flex flex-col gap-1 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{entry.title}</p>
                  <p className="shrink-0 text-xs text-[var(--ink-soft)]">
                    {new Date(entry.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <p className="text-xs text-[var(--ink-soft)]">Time: {entry.teamName}</p>
                <div className="flex items-center gap-3 font-[var(--font-mono)] text-xs text-[var(--ink-soft)]">
                  <span>
                    {entry.wins}V {entry.draws}E {entry.losses}D
                  </span>
                  {(entry.goals > 0 || entry.assists > 0) && (
                    <span className="inline-flex items-center gap-1">
                      <Target size={12} aria-hidden="true" /> {entry.goals}G {entry.assists}A
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
