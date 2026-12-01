import { ChevronLeft, ChevronRight, Plus, Shield, Users } from "lucide-react";
import type { ParsedEntry, PlayerDatabase } from "../../types/player";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";
import { Checkbox } from "../ui/Checkbox";
import { EntryRow } from "./EntryRow";

interface ReviewStepProps {
  players: ParsedEntry[];
  goalkeepers: ParsedEntry[];
  onPlayersChange: (players: ParsedEntry[]) => void;
  onGoalkeepersChange: (goalkeepers: ParsedEntry[]) => void;
  onAddPlayer: () => void;
  onAddGoalkeeper: () => void;
  onBack: () => void;
  onNext: () => void;
  playerDatabase?: PlayerDatabase;
  onLinkPlayer?: (signupId: string, playerKey: string | null) => void;
}

function toggleInclude(list: ParsedEntry[], id: string): ParsedEntry[] {
  return list.map((p) => (p.id === id ? { ...p, include: !p.include } : p));
}

function renameEntry(list: ParsedEntry[], id: string, name: string): ParsedEntry[] {
  return list.map((p) => (p.id === id ? { ...p, name } : p));
}

function removeEntry(list: ParsedEntry[], id: string): ParsedEntry[] {
  return list.filter((p) => p.id !== id);
}

function setAllIncluded(list: ParsedEntry[], include: boolean): ParsedEntry[] {
  return list.map((entry) => ({ ...entry, include }));
}

/**
 * Marcar ou desmarcar a lista inteira de uma vez.
 *
 * Numa pelada de trinta e oito nomes, conferir um por um é o trabalho chato
 * que o app existe para tirar. O estado indeterminado importa: com parte
 * marcada, um quadrado cheio mentiria sobre o que está selecionado.
 */
function ToggleAll({
  list,
  onChange,
  label,
}: {
  list: ParsedEntry[];
  onChange: (next: ParsedEntry[]) => void;
  label: string;
}) {
  const included = list.filter((entry) => entry.include).length;
  const todos = included === list.length && list.length > 0;
  const alguns = included > 0 && !todos;

  return (
    <Checkbox
      bare
      checked={todos}
      indeterminate={alguns}
      onChange={(marcar) => onChange(setAllIncluded(list, marcar))}
      label={todos ? `Desmarcar ${label}` : `Marcar ${label}`}
      description={`${included} de ${list.length} selecionados`}
      className="px-1"
    />
  );
}

export function ReviewStep({
  players,
  goalkeepers,
  onPlayersChange,
  onGoalkeepersChange,
  onAddPlayer,
  onAddGoalkeeper,
  onBack,
  onNext,
  playerDatabase,
  onLinkPlayer,
}: ReviewStepProps) {
  const includedCount = players.filter((p) => p.include).length;

  return (
    <div className="anim-fade-up mt-4 space-y-5">
      <Card>
        <SectionHeader
          icon={Users}
          title={`Jogadores de linha (${includedCount} incluídos)`}
          action={
            <button type="button" onClick={onAddPlayer} className="flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:opacity-80">
              <Plus size={14} /> adicionar
            </button>
          }
        />
        <p className="mb-2 mt-3 text-xs text-[var(--ink-soft)]">
          Desmarque quem não pagou ou não deve entrar no sorteio. Edite o nome se o texto veio bagunçado.
        </p>
        {players.length > 0 && (
          <ToggleAll list={players} onChange={onPlayersChange} label="todos os jogadores" />
        )}
        <div className="anim-stagger mt-2 max-h-96 divide-y divide-dashed divide-[var(--border)] overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] pr-1">
          {players.map((entry) => (
            <EntryRow
              key={entry.id}
              entry={entry}
              accentClass="bg-[var(--brand)]"
              onToggleInclude={(id) => onPlayersChange(toggleInclude(players, id))}
              onRename={(id, name) => onPlayersChange(renameEntry(players, id, name))}
              onRemove={(id) => onPlayersChange(removeEntry(players, id))}
              playerDatabase={playerDatabase}
              onLinkPlayer={onLinkPlayer}
            />
          ))}
        </div>
      </Card>

      {goalkeepers.length > 0 && (
        <Card>
          <SectionHeader
            icon={Shield}
            tone="sky"
            title={`Goleiros (${goalkeepers.filter((g) => g.include).length} incluídos)`}
            action={
              <button type="button" onClick={onAddGoalkeeper} className="flex items-center gap-1 text-xs font-semibold text-[var(--info)] hover:opacity-80">
                <Plus size={14} /> adicionar
              </button>
            }
          />
          <ToggleAll list={goalkeepers} onChange={onGoalkeepersChange} label="todos os goleiros" />
          <div className="anim-stagger mt-2 divide-y divide-dashed divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--surface)]">
            {goalkeepers.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                accentClass="bg-[var(--info)]"
                onToggleInclude={(id) => onGoalkeepersChange(toggleInclude(goalkeepers, id))}
                onRename={(id, name) => onGoalkeepersChange(renameEntry(goalkeepers, id, name))}
                onRemove={(id) => onGoalkeepersChange(removeEntry(goalkeepers, id))}
                playerDatabase={playerDatabase}
                onLinkPlayer={onLinkPlayer}
              />
            ))}
          </div>
        </Card>
      )}

      <div className="flex justify-between">
        <Button variant="ghost" onClick={onBack}>
          <ChevronLeft size={16} /> voltar
        </Button>
        <Button onClick={onNext} disabled={includedCount === 0}>
          Continuar <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
