import { Check, Trash2 } from "lucide-react";
import type { ParsedEntry } from "../../types/player";

interface EntryRowProps {
  entry: ParsedEntry;
  accentClass: string;
  onToggleInclude: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
}

export function EntryRow({ entry, accentClass, onToggleInclude, onRename, onRemove }: EntryRowProps) {
  return (
    <div
      className={`flex items-center gap-2 rounded-lg px-3 py-2 border ${
        entry.include ? "border-zinc-800 bg-zinc-900" : "border-zinc-900 bg-zinc-950 opacity-50"
      }`}
    >
      <button onClick={() => onToggleInclude(entry.id)} className="shrink-0">
        <div className={`h-5 w-5 rounded flex items-center justify-center border ${entry.include ? `${accentClass} border-transparent` : "border-zinc-700"}`}>
          {entry.include && <Check size={13} className="text-zinc-950" />}
        </div>
      </button>
      <input
        value={entry.name}
        onChange={(e) => onRename(entry.id, e.target.value)}
        className="flex-1 bg-transparent text-sm focus:outline-none min-w-0"
      />
      {entry.isPago && <span className="text-xs uppercase font-bold text-emerald-500 shrink-0">pago</span>}
      {!entry.isPago && entry.hasCheck && <span className="text-xs uppercase font-bold text-zinc-500 shrink-0">confirmado</span>}
      <button onClick={() => onRemove(entry.id)} className="text-zinc-700 hover:text-rose-400 shrink-0">
        <Trash2 size={14} />
      </button>
    </div>
  );
}
