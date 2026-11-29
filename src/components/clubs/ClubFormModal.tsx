import { ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import type { Club, ClubInput } from "../../types/club";
import { fileToCrestDataUrl } from "../../utils/crestImage";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { TextField } from "../ui/TextField";
import { ClubCrest } from "./ClubCrest";

interface ClubFormModalProps {
  club?: Club;
  onSubmit: (input: ClubInput) => Promise<void>;
  onClose: () => void;
}

function ColorField({ label, value, onChange }: { label: string; value: string | null; onChange: (value: string | null) => void }) {
  return (
    <label className="block text-xs text-[var(--ink-soft)]">
      {label}
      <span className="mt-1 flex items-center gap-2">
        <input
          type="color"
          value={value ?? "#2f6b3c"}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--bg)]"
          aria-label={label}
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs font-semibold text-[var(--ink-soft)] underline underline-offset-2 hover:text-[var(--ink)]"
          >
            Sem cor
          </button>
        )}
      </span>
    </label>
  );
}

export function ClubFormModal({ club, onSubmit, onClose }: ClubFormModalProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(club?.name ?? "");
  const [shortName, setShortName] = useState(club?.shortName ?? "");
  const [crest, setCrest] = useState<string | null>(club?.crest ?? null);
  const [primaryColor, setPrimaryColor] = useState<string | null>(club?.primaryColor ?? null);
  const [secondaryColor, setSecondaryColor] = useState<string | null>(club?.secondaryColor ?? null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleFile(file: File) {
    setError(null);
    try {
      setCrest(await fileToCrestDataUrl(file));
    } catch (fileError) {
      setError(fileError instanceof Error ? fileError.message : "Não deu para usar essa imagem.");
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        shortName: shortName.trim() || null,
        crest,
        primaryColor,
        secondaryColor,
      });
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Não deu para salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={club ? "Editar clube" : "Novo clube"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <ClubCrest club={{ name: name || "?", shortName, crest, primaryColor }} size={64} />
          <div className="flex flex-col gap-2">
            <Button type="button" variant="secondary" size="sm" icon={<ImagePlus size={14} />} onClick={() => fileInput.current?.click()}>
              {crest ? "Trocar escudo" : "Escolher escudo"}
            </Button>
            {crest && (
              <Button type="button" variant="ghost" size="sm" icon={<Trash2 size={14} />} onClick={() => setCrest(null)}>
                Remover
              </Button>
            )}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void handleFile(file);
            }}
          />
        </div>
        <p className="-mt-2 text-xs text-[var(--ink-soft)]">
          A imagem é reduzida para 256px e comprimida aqui no navegador antes de subir.
        </p>

        <TextField label="Nome" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex: Peladeiros FC" required autoFocus />
        <TextField
          label="Sigla"
          value={shortName}
          onChange={(event) => setShortName(event.target.value)}
          placeholder="Ex: PFC"
          maxLength={12}
        />

        <div className="grid grid-cols-2 gap-3">
          <ColorField label="Cor principal" value={primaryColor} onChange={setPrimaryColor} />
          <ColorField label="Cor secundária" value={secondaryColor} onChange={setSecondaryColor} />
        </div>

        {error && <Alert tone="error">{error}</Alert>}

        <div className="flex gap-2">
          <Button type="button" variant="secondary" fullWidth onClick={onClose}>
            Voltar
          </Button>
          <Button type="submit" fullWidth disabled={saving || !name.trim()}>
            {saving ? "Salvando..." : club ? "Salvar" : "Criar clube"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
