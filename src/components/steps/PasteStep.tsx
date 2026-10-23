import { ChevronRight, ClipboardPaste } from "lucide-react";
import { EXAMPLE_LIST } from "../../utils/exampleList";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

interface PasteStepProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function PasteStep({ value, onChange, onSubmit }: PasteStepProps) {
  return (
    <Card className="anim-fade-up mt-4 space-y-4">
      <div className="flex items-center gap-2 text-sm text-zinc-400">
        <ClipboardPaste size={16} className="text-emerald-400" />
        Cole aqui a lista de confirmados do grupo do WhatsApp
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Cole a lista completa aqui..."
        className="h-56 w-full resize-none rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onChange(EXAMPLE_LIST)}
          className="text-xs text-zinc-500 underline underline-offset-2 hover:text-zinc-300"
        >
          usar exemplo
        </button>
        <Button onClick={onSubmit} disabled={!value.trim()}>
          Analisar lista <ChevronRight size={16} />
        </Button>
      </div>
    </Card>
  );
}
