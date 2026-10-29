import { RefreshCw, Users } from "lucide-react";
import { useState } from "react";
import type { SignupWindow } from "../../types/player";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { TextField } from "../ui/TextField";

interface SignupWindowPanelProps {
  signupWindow: SignupWindow | null;
  signupStatus: string;
  confirmedCount: number;
  onOpen: (title: string) => void;
  onClose: () => void;
  onRefresh: () => void;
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

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm text-zinc-400">
        <Users size={16} className="text-emerald-400" />
        Auto-confirmação dos jogadores
      </div>

      {signupWindow ? (
        <>
          <p className="text-sm text-zinc-300">
            Lista aberta: <span className="font-semibold text-emerald-400">{signupWindow.title}</span>
          </p>
          <p className="text-xs text-zinc-500">{confirmedCount} jogador(es) confirmados pelo site até agora.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" icon={<RefreshCw size={14} aria-hidden="true" />} onClick={onRefresh}>
              Atualizar
            </Button>
            <Button variant="danger" size="sm" onClick={onClose}>
              Fechar lista
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-xs text-zinc-500">
            Abra a lista para que os jogadores confirmem presença pelo próprio site, em vez de colar do WhatsApp.
          </p>
          <TextField value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nome da rodada" />
          <Button size="sm" disabled={!title.trim()} onClick={() => onOpen(title.trim())}>
            Abrir lista
          </Button>
        </>
      )}

      {signupStatus && <p className="text-xs text-zinc-500">{signupStatus}</p>}
    </Card>
  );
}
