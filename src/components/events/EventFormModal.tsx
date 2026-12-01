import { useState, type FormEvent } from "react";
import type { EventSummary, EventType } from "../../types/event";
import type { EventInput } from "../../utils/eventApi";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { TextField } from "../ui/TextField";

interface EventFormModalProps {
  /** Ausente cria; presente edita. */
  event?: EventSummary;
  onSubmit: (input: EventInput) => Promise<void>;
  onClose: () => void;
}

/** `<input type="datetime-local">` fala no fuso local; a API fala ISO em UTC. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function toIso(local: string): string | null {
  return local ? new Date(local).toISOString() : null;
}

/**
 * Vaga é opcional: vazio quer dizer "sem limite", que é diferente de zero.
 * `NumberField` não representa isso, por exigir um número.
 */
function LimitField({
  label,
  value,
  onChange,
  max,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  max: number;
}) {
  return (
    <label className="block text-xs text-[var(--ink-soft)]">
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={value ?? ""}
        placeholder="Sem limite"
        onChange={(changed) => {
          const raw = changed.target.value.trim();
          onChange(raw === "" ? null : Math.max(1, Number(raw)));
        }}
        className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-3 text-base text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
      />
    </label>
  );
}

export function EventFormModal({ event, onSubmit, onClose }: EventFormModalProps) {
  const [title, setTitle] = useState(event?.title ?? "");
  const [eventType, setEventType] = useState<EventType>(event?.eventType ?? "pelada");
  const [scheduledAt, setScheduledAt] = useState(toLocalInput(event?.scheduledAt ?? null));
  const [description, setDescription] = useState(event?.description ?? "");
  const [formatNotes, setFormatNotes] = useState(event?.formatNotes ?? "");
  const [lineLimit, setLineLimit] = useState(event?.lineLimit ?? null);
  const [goalkeeperLimit, setGoalkeeperLimit] = useState(event?.goalkeeperLimit ?? null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(submitEvent: FormEvent) {
    submitEvent.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        eventType,
        scheduledAt: toIso(scheduledAt),
        description: description.trim() || null,
        formatNotes: formatNotes.trim() || null,
        lineLimit,
        goalkeeperLimit,
      });
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Não deu para salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={event ? "Editar evento" : "Novo evento"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField
          label="Nome"
          value={title}
          onChange={(changed) => setTitle(changed.target.value)}
          placeholder="Ex: Pelada de quinta"
          required
          autoFocus
        />

        <div className="grid grid-cols-2 gap-2">
          {(["pelada", "tournament"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setEventType(type)}
              aria-pressed={eventType === type}
              className={`rounded-lg border py-2.5 text-sm font-semibold transition-colors ${
                eventType === type
                  ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]"
                  : "border-[var(--border)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
              }`}
            >
              {type === "pelada" ? "Pelada" : "Torneio"}
            </button>
          ))}
        </div>

        <label className="block text-xs text-[var(--ink-soft)]">
          Data e horário
          <input
            type="datetime-local"
            value={scheduledAt}
            onChange={(changed) => setScheduledAt(changed.target.value)}
            className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-3 text-base text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
          />
          <span className="mt-1 block">Pode ficar em branco; dá para marcar depois.</span>
        </label>

        <label className="block text-xs text-[var(--ink-soft)]">
          Descrição
          <textarea
            value={description}
            onChange={(changed) => setDescription(changed.target.value)}
            rows={2}
            maxLength={1000}
            placeholder="O que os jogadores precisam saber"
            className="mt-1 w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-3 text-base text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
          />
        </label>

        <TextField
          label="Formato e regras"
          value={formatNotes}
          onChange={(changed) => setFormatNotes(changed.target.value)}
          placeholder="Ex: times de 5, com goleiro, melhor de 3"
          maxLength={500}
        />

        <div className="grid grid-cols-2 gap-3">
          <LimitField label="Vagas na linha" value={lineLimit} onChange={setLineLimit} max={200} />
          <LimitField label="Vagas no gol" value={goalkeeperLimit} onChange={setGoalkeeperLimit} max={50} />
        </div>

        {error && <Alert tone="error">{error}</Alert>}

        <div className="flex gap-2">
          <Button type="button" variant="secondary" fullWidth onClick={onClose}>
            Voltar
          </Button>
          <Button type="submit" fullWidth disabled={saving || !title.trim()}>
            {saving ? "Salvando..." : event ? "Salvar" : "Criar evento"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
