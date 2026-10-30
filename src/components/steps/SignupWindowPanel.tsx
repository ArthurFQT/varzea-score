import { Check, Copy, RefreshCw, Users } from "lucide-react";
import { useState } from "react";
import type { SignupWindow } from "../../types/player";
import { buildSignupShareText } from "../../utils/shareText";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { TextField } from "../ui/TextField";

interface SignupWindowPanelProps {
  signupWindow: SignupWindow | null;
  signupStatus: string;
  confirmedCount: number;
  onOpen: (title: string, lineLimit: number | null, goalkeeperLimit: number | null) => void;
  onClose: () => void;
  onRefresh: () => void;
}

function parseLimit(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : null;
}

export function SignupWindowPanel({
  signupWindow,
  signupStatus,
  confirmedCount,
  onOpen,
  onClose,
  onRefresh,
}: SignupWindowPanelProps) {
  const [title, setTitle] = useState(`Pelada ${new Date().toLocaleDateString("pt-BR")}`);
  const [lineLimit, setLineLimit] = useState("");
  const [goalkeeperLimit, setGoalkeeperLimit] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);

  async function handleCopyLink() {
    if (!signupWindow) return;
    const text = buildSignupShareText(signupWindow, window.location.origin);
    await navigator.clipboard.writeText(text);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm text-[var(--ink-soft)]">
        <Users size={16} className="text-[var(--brand)]" />
        Auto-confirmação dos jogadores
      </div>

      {signupWindow ? (
        <div className="chalk-divider space-y-3 pt-3">
          <p className="text-sm text-[var(--ink)]">
            Lista aberta: <span className="font-semibold text-[var(--brand)]">{signupWindow.title}</span>
          </p>
          <p className="text-xs text-[var(--ink-soft)]">{confirmedCount} jogador(es) confirmados pelo site até agora.</p>
          <p className="text-xs text-[var(--ink-soft)]">
            Linha: {signupWindow.lineConfirmed}
            {signupWindow.lineLimit !== null ? `/${signupWindow.lineLimit}` : ""}
            {signupWindow.lineWaiting > 0 ? ` (+${signupWindow.lineWaiting} na espera)` : ""} · Goleiros:{" "}
            {signupWindow.goalkeeperConfirmed}
            {signupWindow.goalkeeperLimit !== null ? `/${signupWindow.goalkeeperLimit}` : ""}
            {signupWindow.goalkeeperWaiting > 0 ? ` (+${signupWindow.goalkeeperWaiting} na espera)` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" icon={<RefreshCw size={14} aria-hidden="true" />} onClick={onRefresh}>
              Atualizar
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
        </div>
      ) : (
        <div className="chalk-divider space-y-3 pt-3">
          <p className="text-xs text-[var(--ink-soft)]">
            Abra a lista para que os jogadores confirmem presença pelo próprio site, em vez de colar do WhatsApp.
          </p>
          <TextField value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nome da rodada" />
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
          <Button size="sm" disabled={!title.trim()} onClick={() => onOpen(title.trim(), parseLimit(lineLimit), parseLimit(goalkeeperLimit))}>
            Abrir lista
          </Button>
        </div>
      )}

      {signupStatus && <p className="text-xs text-[var(--ink-soft)]">{signupStatus}</p>}
    </Card>
  );
}
