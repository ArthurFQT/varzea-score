import { ChevronRight, ClipboardPaste } from "lucide-react";
import type { SignupWindow } from "../../types/player";
import type { OpenWindowInput } from "../../utils/signupApi";
import { canAdminAddParticipant } from "../../utils/eventStatus";
import { EXAMPLE_LIST } from "../../utils/exampleList";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { EventParticipants } from "../events/EventParticipants";
import { SignupWindowPanel } from "./SignupWindowPanel";

interface PasteStepProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  signupWindow: SignupWindow | null;
  signupStatus: string;
  confirmedCount: number;
  onOpenSignupWindow: (input: OpenWindowInput) => void;
  onUpdateSignupWindow: (input: Partial<OpenWindowInput>) => Promise<void>;
  onUpdateSignupWindowLimits: (lineLimit: number | null, goalkeeperLimit: number | null) => Promise<void>;
  onCloseSignupWindow: () => void;
  onRefreshSignups: () => void;
}

export function PasteStep({
  value,
  onChange,
  onSubmit,
  signupWindow,
  signupStatus,
  confirmedCount,
  onOpenSignupWindow,
  onUpdateSignupWindow,
  onUpdateSignupWindowLimits,
  onCloseSignupWindow,
  onRefreshSignups,
}: PasteStepProps) {
  return (
    <div className="anim-fade-up mt-4 space-y-4">
      <SignupWindowPanel
        signupWindow={signupWindow}
        signupStatus={signupStatus}
        confirmedCount={confirmedCount}
        onOpen={onOpenSignupWindow}
        onUpdateDetails={onUpdateSignupWindow}
        onUpdateLimits={onUpdateSignupWindowLimits}
        onClose={onCloseSignupWindow}
        onRefresh={onRefreshSignups}
      />

      {signupWindow && (
        <EventParticipants
          eventId={signupWindow.id}
          canManage
          canAdd={canAdminAddParticipant(signupWindow.status)}
          onChanged={onRefreshSignups}
        />
      )}

      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-[var(--ink-soft)]">
          <ClipboardPaste size={16} className="text-[var(--brand)]" />
          Cole aqui a lista de confirmados do grupo do WhatsApp (opcional, para convidados sem conta)
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Cole a lista completa aqui..."
          className="h-56 w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-[var(--font-mono)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
        />
        <div className="chalk-divider flex flex-wrap items-center justify-between gap-2 pt-3">
          <button
            type="button"
            onClick={() => onChange(EXAMPLE_LIST)}
            className="text-xs text-[var(--ink-soft)] underline underline-offset-2 hover:text-[var(--ink)]"
          >
            usar exemplo
          </button>
          {/*
            O avanço não pode depender de colar texto: com gente confirmada
            pelo link, o admin ficava travado aqui com o botão apagado, e a
            lista do WhatsApp virava obrigatória num fluxo que deveria aceitar
            as duas entradas.
          */}
          <Button onClick={onSubmit} disabled={!value.trim() && confirmedCount === 0}>
            {value.trim() ? "Analisar lista" : `Continuar com ${confirmedCount} confirmado(s)`}
            <ChevronRight size={16} />
          </Button>
        </div>
      </Card>
    </div>
  );
}
