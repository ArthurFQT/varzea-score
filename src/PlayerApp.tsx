import { CheckCircle2, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { Alert } from "./components/ui/Alert";
import { Button } from "./components/ui/Button";
import { Card } from "./components/ui/Card";
import { Checkbox } from "./components/ui/Checkbox";
import { Logo } from "./components/ui/Logo";
import { useAuth } from "./hooks/useAuth";
import * as signupApi from "./utils/signupApi";
import type { SignupWindow } from "./types/player";

export default function PlayerApp() {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [signupWindow, setSignupWindow] = useState<SignupWindow | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [wantsGoalkeeper, setWantsGoalkeeper] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const openWindow = await signupApi.getOpenWindow();
      setSignupWindow(openWindow);

      if (openWindow) {
        const mine = await signupApi.getMySignup(openWindow.id);
        setConfirmed(Boolean(mine && !mine.withdrawnAt));
        setWantsGoalkeeper(mine?.wantsGoalkeeper ?? false);
      } else {
        setConfirmed(false);
        setWantsGoalkeeper(false);
      }
    } catch {
      setError("Não foi possível carregar a lista. Tente de novo em instantes.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- loads the open signup window and this player's status on mount
    void load();
  }, []);

  async function handleConfirm(nextWantsGoalkeeper: boolean) {
    if (!signupWindow) return;
    setSaving(true);
    setError(null);
    try {
      await signupApi.confirmSignup(signupWindow.id, nextWantsGoalkeeper);
      setConfirmed(true);
      setWantsGoalkeeper(nextWantsGoalkeeper);
    } catch {
      setError("A lista pode ter fechado. Atualizando...");
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleWithdraw() {
    if (!signupWindow) return;
    setSaving(true);
    setError(null);
    try {
      await signupApi.withdrawSignup(signupWindow.id);
      setConfirmed(false);
    } catch {
      setError("Não foi possível desfazer a confirmação. Tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)]">
      <div className="pitch-backdrop pointer-events-none absolute inset-x-0 top-0 h-[560px]" />
      <div className="relative mx-auto max-w-sm px-4 py-10">
        <header className="app-card mb-4 flex items-center justify-between gap-3 rounded-2xl p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--brand)]/20 bg-[var(--brand)]/10 text-[var(--brand)]">
              <Logo size={23} strokeWidth={2.4} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand)]">VárzeaScore</p>
              <p className="truncate text-sm font-semibold">{user?.name}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" icon={<LogOut size={16} aria-hidden="true" />} onClick={() => logout()}>
            Sair
          </Button>
        </header>

        {loading && <Card className="text-center text-sm text-[var(--ink-soft)]">Carregando...</Card>}

        {!loading && !signupWindow && (
          <Card className="text-center text-sm text-[var(--ink-soft)]">
            Nenhuma lista aberta no momento. Volte quando o organizador abrir a próxima pelada.
          </Card>
        )}

        {!loading && signupWindow && (
          <div
            className="flex flex-col gap-4 border border-[var(--border)] bg-[var(--surface)] p-5"
            style={{ clipPath: "polygon(0 0,100% 0,100% calc(100% - 24px),calc(100% - 24px) 100%,0 100%)" }}
          >
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--ink-soft)]">Pelada</p>
              <p className="font-[var(--font-display)] text-2xl font-semibold">{signupWindow.title}</p>
            </div>

            {confirmed && (
              <div className="flex items-center gap-2 rounded-lg border border-[var(--brand)]/30 bg-[var(--brand)]/10 px-3 py-2 text-sm text-[var(--brand)]">
                <CheckCircle2 size={18} aria-hidden="true" />
                Presença confirmada
              </div>
            )}

            <Checkbox
              checked={wantsGoalkeeper}
              onChange={(checked) => {
                setWantsGoalkeeper(checked);
                if (confirmed) void handleConfirm(checked);
              }}
              label="Quero jogar de goleiro"
            />

            {error && <Alert tone="error">{error}</Alert>}

            {confirmed ? (
              <Button variant="danger" disabled={saving} onClick={handleWithdraw}>
                {saving ? "Aguarde..." : "Desistir da pelada"}
              </Button>
            ) : (
              <Button disabled={saving} onClick={() => handleConfirm(wantsGoalkeeper)}>
                {saving ? "Aguarde..." : "Confirmar presença"}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
