import { Goal } from "lucide-react";
import type { GoalRecord, Team } from "../../types/player";
import { Alert } from "../ui/Alert";
import { SectionHeader } from "../ui/SectionHeader";

interface GoalListProps {
  goals: GoalRecord[];
  teams: (Team | undefined)[];
  onRemoveGoal: (goalId: string) => void;
}

export function GoalList({ goals, teams, onRemoveGoal }: GoalListProps) {
  if (goals.length === 0) return <Alert>Nenhum gol registrado nesta partida.</Alert>;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
      <SectionHeader icon={Goal} title="Gols da partida" />
      <div className="anim-stagger mt-3 divide-y divide-dashed divide-[var(--border)]">
        {goals.map((goal, index) => {
          const team = teams.find((item) => item?.id === goal.teamId);
          return (
            <div key={goal.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm first:pt-0 last:pb-0">
              <span className="min-w-32 flex-1 truncate">
                <span className="mr-1.5 font-[var(--font-mono)] text-xs text-[var(--ink-soft)]">{String(index + 1).padStart(2, "0")}</span>
                {team?.name || "Time"} - {goal.playerName || "Sem artilheiro"}
                {goal.minute !== null ? <span className="font-[var(--font-mono)]">{` (${goal.minute}min)`}</span> : ""}
                {goal.assistPlayerName ? ` · Assist. ${goal.assistPlayerName}` : ""}
              </span>
              <button type="button" onClick={() => onRemoveGoal(goal.id)} className="shrink-0 text-xs text-[var(--danger)] hover:opacity-80">
                remover
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
