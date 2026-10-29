import { Check, Trash2 } from "lucide-react";
import type { ParsedEntry, PlayerDatabase } from "../../types/player";

interface EntryRowProps {
  entry: ParsedEntry;
  accentClass: string;
  onToggleInclude: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
  playerDatabase?: PlayerDatabase;
  onLinkPlayer?: (signupId: string, playerKey: string | null) => void;
}

export function EntryRow({
  entry,
  accentClass,
  onToggleInclude,
  onRename,
  onRemove,
  playerDatabase,
  onLinkPlayer,
}: EntryRowProps) {
  const isSignup = Boolean(entry.signupId);

  return (
    <div
      className={`flex flex-wrap items-center gap-2 rounded-lg px-3 py-2 border ${
        entry.include ? "border-[var(--border)] bg-[var(--surface)]" : "border-[var(--border)] bg-[var(--bg)] opacity-50"
      }`}
    >
      <button onClick={() => onToggleInclude(entry.id)} className="shrink-0">
        <div className={`h-5 w-5 rounded flex items-center justify-center border ${entry.include ? `${accentClass} border-transparent` : "border-[var(--border)]"}`}>
          {entry.include && <Check size={13} className="text-[var(--brand-ink)]" />}
        </div>
      </button>
      <input
        value={entry.name}
        onChange={(e) => onRename(entry.id, e.target.value)}
        className="flex-1 bg-transparent text-sm focus:outline-none min-w-0"
      />
      {entry.isPago && <span className="text-xs uppercase font-bold text-[var(--brand)] shrink-0">pago</span>}
      {!entry.isPago && entry.hasCheck && !isSignup && (
        <span className="text-xs uppercase font-bold text-[var(--ink-soft)] shrink-0">confirmado</span>
      )}
      {isSignup && <span className="text-xs uppercase font-bold text-[var(--info)] shrink-0">pelo site</span>}
      {isSignup && playerDatabase && onLinkPlayer && (
        <select
          value={entry.linkedPlayerKey ?? ""}
          onChange={(e) => onLinkPlayer(entry.signupId!, e.target.value || null)}
          className="shrink-0 rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
        >
          <option value="">Jogador novo</option>
          {Object.entries(playerDatabase).map(([key, record]) => (
            <option key={key} value={key}>
              {record.name}
            </option>
          ))}
        </select>
      )}
      <button onClick={() => onRemove(entry.id)} className="text-[var(--ink-soft)] hover:text-[var(--danger)] shrink-0">
        <Trash2 size={14} />
      </button>
    </div>
  );
}
