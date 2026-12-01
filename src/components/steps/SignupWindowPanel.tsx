import { Check, Copy, Pencil, RefreshCw, Trophy, Users } from "lucide-react";
import { useState } from "react";
import type { SignupEventType, SignupWindow } from "../../types/player";
import type { OpenWindowInput } from "../../utils/signupApi";
import { buildSignupShareText } from "../../utils/shareText";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { TextField } from "../ui/TextField";

interface SignupWindowPanelProps {
  signupWindow: SignupWindow | null;
  signupStatus: string;
  confirmedCount: number;
  onOpen: (input: OpenWindowInput) => void;
  onUpdateDetails: (input: Partial<OpenWindowInput>) => Promise<void>;
  onUpdateLimits: (lineLimit: number | null, goalkeeperLimit: number | null) => Promise<void>;
  onClose: () => void;
  onRefresh: () => void;
}

function parseLimit(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : null;
}

function EventTypeToggle({ value, onChange }: { value: SignupEventType; onChange: (next: SignupEventType) => void }) {
  return (
    <div className="flex gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1 text-sm">
      <button
        type="button"
        onClick={() => onChange("pelada")}
        className={`flex-1 rounded-md py-2 font-semibold transition-colors ${
          value === "pelada" ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "text-[var(--ink-soft)]"
        }`}
      >
        Pelada
      </button>
      <button
        type="button"
        onClick={() => onChange("tournament")}
        className={`flex-1 rounded-md py-2 font-semibold transition-colors ${
          value === "tournament" ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "text-[var(--ink-soft)]"
        }`}
      >
        Torneio
      </button>
    </div>
  );
}

function EventTypeBadge({ eventType }: { eventType: SignupEventType }) {
  if (eventType !== "tournament") return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-600">
      <Trophy size={12} aria-hidden="true" /> Torneio
    </span>
  );
}

function formatScheduledAt(scheduledAt: string | null): string | null {
  if (!scheduledAt) return null;
  const date = new Date(scheduledAt);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

/** Converte um valor de <input type="datetime-local"> (sem timezone) para ISO, ou null se vazio. */
function datetimeLocalToIso(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Converte um ISO salvo para o formato aceito por <input type="datetime-local">. */
function isoToDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function SignupWindowPanel({
  signupWindow,
  signupStatus,
  confirmedCount,
  onOpen,
  onUpdateDetails,
  onUpdateLimits,
  onClose,
  onRefresh,
}: SignupWindowPanelProps) {
  const [title, setTitle] = useState(`Pelada ${new Date().toLocaleDateString("pt-BR")}`);
  const [eventType, setEventType] = useState<SignupEventType>("pelada");
  const [scheduledAt, setScheduledAt] = useState("");
  const [formatNotes, setFormatNotes] = useState("");
  const [lineLimit, setLineLimit] = useState("");
  const [goalkeeperLimit, setGoalkeeperLimit] = useState("");
  const [editing, setEditing] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  async function handleCopyLink() {
    if (!signupWindow) return;
    // A página do evento, não a raiz: quem recebe o link precisa cair na lista.
    const text = buildSignupShareText(signupWindow, `${window.location.origin}/evento/${signupWindow.id}`);
    await navigator.clipboard.writeText(text);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  }

  function startEditing() {
    if (!signupWindow) return;
    setTitle(signupWindow.title);
    setEventType(signupWindow.eventType);
    setScheduledAt(isoToDatetimeLocal(signupWindow.scheduledAt));
    setFormatNotes(signupWindow.formatNotes ?? "");
    setLineLimit(signupWindow.lineLimit !== null ? String(signupWindow.lineLimit) : "");
    setGoalkeeperLimit(signupWindow.goalkeeperLimit !== null ? String(signupWindow.goalkeeperLimit) : "");
    setEditing(true);
  }

  /**
   * Em sequência, não em paralelo: as duas chamadas guardam a resposta no
   * mesmo estado, e disparadas juntas vencia a que chegasse por último —
   * então salvar detalhe e limite ao mesmo tempo descartava um dos dois.
   */
  async function saveEdits() {
    await onUpdateDetails({
      title: title.trim(),
      eventType,
      scheduledAt: datetimeLocalToIso(scheduledAt),
      formatNotes: formatNotes.trim() || null,
    });
    await onUpdateLimits(parseLimit(lineLimit), parseLimit(goalkeeperLimit));
    setEditing(false);
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm text-[var(--ink-soft)]">
        <Users size={16} className="text-[var(--brand)]" />
        Auto-confirmação dos jogadores
      </div>

      {signupWindow && signupWindow.status !== "signups_open" ? (
        // O evento existe mas não está recebendo confirmação. Antes da agenda
        // isso não acontecia, porque só havia "a lista aberta"; agora o admin
        // pode entrar num evento agendado ou já encerrado.
        <div className="chalk-divider space-y-2 pt-3">
          <div className="flex items-center gap-2">
            <p className="text-sm text-[var(--ink)]">
              <span className="font-semibold">{signupWindow.title}</span>
            </p>
            <EventTypeBadge eventType={signupWindow.eventType} />
          </div>
          <p className="text-xs text-[var(--ink-soft)]">
            {signupWindow.status === "scheduled"
              ? "Este evento ainda não está recebendo confirmação. Abra as inscrições pela Agenda."
              : "Este evento não está mais recebendo confirmação."}
          </p>
          <p className="text-xs text-[var(--ink-soft)]">
            Confirmados até aqui — linha: {signupWindow.lineConfirmed} · goleiros: {signupWindow.goalkeeperConfirmed}
          </p>
        </div>
      ) : signupWindow ? (
        <div className="chalk-divider space-y-3 pt-3">
          <div className="flex items-center gap-2">
            <p className="text-sm text-[var(--ink)]">
              Lista aberta: <span className="font-semibold text-[var(--brand)]">{signupWindow.title}</span>
            </p>
            <EventTypeBadge eventType={signupWindow.eventType} />
          </div>
          {formatScheduledAt(signupWindow.scheduledAt) && (
            <p className="text-xs text-[var(--ink-soft)]">Quando: {formatScheduledAt(signupWindow.scheduledAt)}</p>
          )}
          {signupWindow.formatNotes && <p className="text-xs text-[var(--ink-soft)]">Formato: {signupWindow.formatNotes}</p>}
          <p className="text-xs text-[var(--ink-soft)]">{confirmedCount} jogador(es) confirmados pelo site até agora.</p>
          <p className="text-xs text-[var(--ink-soft)]">
            Linha: {signupWindow.lineConfirmed}
            {signupWindow.lineLimit !== null ? `/${signupWindow.lineLimit}` : ""}
            {signupWindow.lineWaiting > 0 ? ` (+${signupWindow.lineWaiting} na espera)` : ""} · Goleiros:{" "}
            {signupWindow.goalkeeperConfirmed}
            {signupWindow.goalkeeperLimit !== null ? `/${signupWindow.goalkeeperLimit}` : ""}
            {signupWindow.goalkeeperWaiting > 0 ? ` (+${signupWindow.goalkeeperWaiting} na espera)` : ""}
          </p>

          {editing ? (
            <div className="space-y-3">
              <TextField value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nome da rodada" />
              <EventTypeToggle value={eventType} onChange={setEventType} />
              <TextField
                label="Data e horário"
                type="datetime-local"
                value={scheduledAt}
                onChange={(event) => setScheduledAt(event.target.value)}
              />
              <TextField
                label="Formato e regras"
                value={formatNotes}
                onChange={(event) => setFormatNotes(event.target.value)}
                placeholder="Ex: times de 5, com goleiro, melhor de 3"
              />
              <div className="grid grid-cols-2 gap-2">
                <TextField
                  label="Vagas de linha"
                  type="number"
                  min={1}
                  value={lineLimit}
                  onChange={(event) => setLineLimit(event.target.value)}
                  placeholder="Sem limite"
                />
                <TextField
                  label="Vagas de goleiro"
                  type="number"
                  min={1}
                  value={goalkeeperLimit}
                  onChange={(event) => setGoalkeeperLimit(event.target.value)}
                  placeholder="Sem limite"
                />
              </div>
              <div className="flex gap-2">
                <Button size="sm" disabled={!title.trim()} onClick={() => void saveEdits()}>
                  Salvar
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setEditing(false)}>
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" icon={<RefreshCw size={14} aria-hidden="true" />} onClick={onRefresh}>
                Atualizar
              </Button>
              <Button variant="secondary" size="sm" icon={<Pencil size={14} aria-hidden="true" />} onClick={startEditing}>
                Editar detalhes
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={linkCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                onClick={handleCopyLink}
              >
                {linkCopied ? "Copiado!" : "Copiar link da lista"}
              </Button>
              <Button variant="danger" size="sm" onClick={onClose}>
                Fechar lista
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="chalk-divider space-y-3 pt-3">
          <p className="text-xs text-[var(--ink-soft)]">
            Abra a lista para que os jogadores confirmem presença pelo próprio site, em vez de colar do WhatsApp.
          </p>
          <TextField value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nome da rodada" />
          <EventTypeToggle value={eventType} onChange={setEventType} />
          <TextField
            label="Data e horário (opcional)"
            type="datetime-local"
            value={scheduledAt}
            onChange={(event) => setScheduledAt(event.target.value)}
          />
          <TextField
            label="Formato e regras (opcional)"
            value={formatNotes}
            onChange={(event) => setFormatNotes(event.target.value)}
            placeholder="Ex: times de 5, com goleiro, melhor de 3"
          />
          <div className="grid grid-cols-2 gap-2">
            <TextField
              label="Vagas de linha"
              type="number"
              min={1}
              value={lineLimit}
              onChange={(event) => setLineLimit(event.target.value)}
              placeholder="Sem limite"
            />
            <TextField
              label="Vagas de goleiro"
              type="number"
              min={1}
              value={goalkeeperLimit}
              onChange={(event) => setGoalkeeperLimit(event.target.value)}
              placeholder="Sem limite"
            />
          </div>
          <Button
            size="sm"
            disabled={!title.trim()}
            onClick={() =>
              onOpen({
                title: title.trim(),
                lineLimit: parseLimit(lineLimit),
                goalkeeperLimit: parseLimit(goalkeeperLimit),
                eventType,
                scheduledAt: datetimeLocalToIso(scheduledAt),
                formatNotes: formatNotes.trim() || null,
              })
            }
          >
            Abrir lista
          </Button>
        </div>
      )}

      {signupStatus && <p className="text-xs text-[var(--ink-soft)]">{signupStatus}</p>}
    </Card>
  );
}
