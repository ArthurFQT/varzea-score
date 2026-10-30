import { CheckCircle2, ClipboardList, Clock, LogOut, Trophy, UserCircle2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { PlayerProfileScreen } from "./components/player/PlayerProfileScreen";
import { RosterScreen } from "./components/player/RosterScreen";
import { Alert } from "./components/ui/Alert";
import { Button } from "./components/ui/Button";
import { Card } from "./components/ui/Card";
import { Checkbox } from "./components/ui/Checkbox";
import { Logo } from "./components/ui/Logo";
import { Tabs, type TabItem } from "./components/ui/Tabs";
import { useAuth } from "./hooks/useAuth";
import * as signupApi from "./utils/signupApi";
import type { SignupWindow } from "./types/player";

type PlayerScreen = "lista" | "perfil" | "elenco";

const NAV_ITEMS: TabItem<PlayerScreen>[] = [
  { key: "lista", label: "Lista", icon: ClipboardList },
  { key: "perfil", label: "Perfil", icon: UserCircle2 },
  { key: "elenco", label: "Elenco", icon: Users },
];

export default function PlayerApp() {
  const { user, logout } = useAuth();
  const [screen, setScreen] = useState<PlayerScreen>("lista");
  const [loading, setLoading] = useState(true);
  const [signupWindow, setSignupWindow] = useState<SignupWindow | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [waitlisted, setWaitlisted] = useState(false);
  const [waitlistPosition, setWaitlistPosition] = useState<number | null>(null);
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
        const isActive = Boolean(mine && !mine.withdrawnAt);
        setConfirmed(isActive && mine?.status === "confirmed");
        setWaitlisted(isActive && mine?.status === "waiting");
        setWaitlistPosition(mine?.waitlistPosition ?? null);
        setWantsGoalkeeper(mine?.wantsGoalkeeper ?? false);
      } else {
        setConfirmed(false);
        setWaitlisted(false);
        setWaitlistPosition(null);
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
      await load();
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
      setWaitlisted(false);
      setWaitlistPosition(null);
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
            <div
              className="shape-pennant grid size-11 shrink-0 place-items-center border border-[var(--brand)]/20 bg-[var(--brand)]/10 text-[var(--brand)]"
              style={{ ["--pennant-notch" as string]: "10px" }}
            >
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

        <Tabs items={NAV_ITEMS} value={screen} onChange={setScreen} variant="pill" className="mb-4" />

        {screen === "perfil" && <PlayerProfileScreen />}
        {screen === "elenco" && <RosterScreen />}

        {screen === "lista" && loading && <Card className="text-center text-sm text-[var(--ink-soft)]">Carregando...</Card>}

        {screen === "lista" && !loading && !signupWindow && (
          <Card className="text-center text-sm text-[var(--ink-soft)]">
            Nenhuma lista aberta no momento. Volte quando o organizador abrir a próxima pelada.
          </Card>
        )}

        {screen === "lista" && !loading && signupWindow && (
          <Card variant="pennant" className="flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs uppercase tracking-wide text-[var(--ink-soft)]">
                  {signupWindow.eventType === "tournament" ? "Torneio" : "Pelada"}
                </p>
                {signupWindow.eventType === "tournament" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-600">
                    <Trophy size={12} aria-hidden="true" /> Torneio
                  </span>
                )}
              </div>
              <p className="font-[var(--font-display)] text-2xl font-semibold">{signupWindow.title}</p>
              {signupWindow.scheduledAt && (
                <p className="mt-1 text-xs text-[var(--ink-soft)]">
                  {new Date(signupWindow.scheduledAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                </p>
              )}
              {signupWindow.formatNotes && <p className="mt-1 text-xs text-[var(--ink-soft)]">{signupWindow.formatNotes}</p>}
              <p className="mt-1 text-xs text-[var(--ink-soft)]">
                Linha: {signupWindow.lineConfirmed}
                {signupWindow.lineLimit !== null ? `/${signupWindow.lineLimit}` : ""} · Goleiros: {signupWindow.goalkeeperConfirmed}
                {signupWindow.goalkeeperLimit !== null ? `/${signupWindow.goalkeeperLimit}` : ""}
              </p>
            </div>

            {confirmed && (
              <div className="flex items-center gap-2 rounded-lg border border-[var(--brand)]/30 bg-[var(--brand)]/10 px-3 py-2 text-sm text-[var(--brand)]">
                <CheckCircle2 size={18} aria-hidden="true" />
                Presença confirmada
              </div>
            )}

            {waitlisted && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-600">
                <Clock size={18} aria-hidden="true" />
                Na lista de espera{waitlistPosition ? ` · posição ${waitlistPosition}` : ""}
              </div>
            )}

            <Checkbox
              checked={wantsGoalkeeper}
              onChange={(checked) => {
                setWantsGoalkeeper(checked);
                if (confirmed || waitlisted) void handleConfirm(checked);
              }}
              label="Quero jogar de goleiro"
            />

            {error && <Alert tone="error">{error}</Alert>}

            {confirmed || waitlisted ? (
              <Button variant="danger" disabled={saving} onClick={handleWithdraw}>
                {saving ? "Aguarde..." : "Desistir da pelada"}
              </Button>
            ) : (
              <Button disabled={saving} onClick={() => handleConfirm(wantsGoalkeeper)}>
                {saving ? "Aguarde..." : "Confirmar presença"}
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
