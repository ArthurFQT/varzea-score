import { ChevronRight, ClipboardPaste } from "lucide-react";
import { EXAMPLE_LIST } from "../../utils/exampleList";

interface PasteStepProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function PasteStep({ value, onChange, onSubmit }: PasteStepProps) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 mt-4 space-y-4">
      <div className="flex items-center gap-2 text-sm text-zinc-400">
        <ClipboardPaste size={16} className="text-emerald-400" />
        Cole aqui a lista de confirmados do grupo do WhatsApp
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Cole a lista completa aqui..."
        className="w-full h-56 rounded-lg bg-zinc-950 border border-zinc-800 p-3 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-emerald-600"
      />
      <div className="flex flex-wrap gap-2 justify-between items-center">
        <button onClick={() => onChange(EXAMPLE_LIST)} className="text-xs text-zinc-500 hover:text-zinc-300 underline underline-offset-2">
          usar exemplo
        </button>
        <button
          onClick={onSubmit}
          disabled={!value.trim()}
          className="flex items-center gap-1.5 bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 font-semibold text-sm px-4 py-2.5 rounded-lg hover:bg-emerald-400 transition-colors"
        >
          Analisar lista <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
