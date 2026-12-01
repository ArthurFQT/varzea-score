import { CalendarDays, Check, Users, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { EventParticipants } from "./components/events/EventParticipants";
import { PublicShell } from "./components/layout/PublicShell";
import { Alert } from "./components/ui/Alert";
import { Badge } from "./components/ui/Badge";
import { Button } from "./components/ui/Button";
import { Card } from "./components/ui/Card";
import { Checkbox } from "./components/ui/Checkbox";
import type { EventDetail, EventStatus } from "./types/event";
import type { MySignup } from "./types/player";
import { apiRequest } from "./utils/apiClient";
import { getMe } from "./utils/authApi";
import { STATUS_LABEL, TYPE_LABEL, formatEventDate } from "./utils/eventLabels";
import { canAdminAddParticipant } from "./utils/eventStatus";
import * as signupApi from "./utils/signupApi";

/** O detalhe público traz as contagens de vaga junto, mas nunca os nomes. */
interface PublicEvent extends EventDetail {
  lineConfirmed: number;
  lineWaiting: number;
  goalkeeperConfirmed: number;
  goalkeeperWaiting: number;
}

const BADGE_TONE: Record<EventStatus, "live" | "success" | "scheduled" | "finished" | "warning"> = {
  in_progress: "live",
  signups_open: "success",
  scheduled: "scheduled",
  finished: "finished",
  cancelled: "warning",
};

function Vacancies({ label, confirmed, limit, waiting }: { label: string; confirmed: number; limit: number | null; waiting: number }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-3 text-center">
      <p className="font-[var(--font-display)] text-3xl font-bold leading-none">
        {confirmed}
        {limit !== null && <span className="text-[var(--ink-soft)]">/{limit}</span>}
      </p>
      <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-soft)]">{label}</p>
      {waiting > 0 && <p className="mt-0.5 text-[11px] text-[var(--accent)]">+{waiting} na espera</p>}
    </div>
  );
}

export default function EventApp({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [user, setUser] = useState<{ id: string; role?: string } | null>(null);
  const [mySignup, setMySignup] = useState<MySignup | null>(null);
  const [wantsGoalkeeper, setWantsGoalkeeper] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const detail = await apiRequest<PublicEvent>(`/events/${eventId}`);
    setEvent(detail);
    return detail;
  }, [eventId]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [detail, me] = await Promise.all([apiRequest<PublicEvent>(`/events/${eventId}`), getMe().catch(() => null)]);
        if (!active) return;
        setEvent(detail);
        setUser(me);
        if (me) setMySignup(await signupApi.getMySignup(eventId).catch(() => null));
      } catch {
        if (active) setNotFound(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [eventId]);

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await signupApi.confirmSignup(eventId, wantsGoalkeeper);
      setMySignup(await signupApi.getMySignup(eventId));
      await refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Não deu para confirmar.");
    } finally {
      setBusy(false);
    }
  }

  async function withdraw() {
    setBusy(true);
    setError(null);
    try {
      await signupApi.withdrawSignup(eventId);
      setMySignup(null);
      await refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Não deu para desistir.");
    } finally {
      setBusy(false);
    }
  }

  if (notFound) {
    return (
      <PublicShell title="Pelada e torneio">
        <Card className="text-center">
          <p className="text-sm text-[var(--ink-soft)]">Esse evento não existe ou o link está errado.</p>
        </Card>
      </PublicShell>
    );
  }

  if (!event) {
    return (
      <PublicShell title="Pelada e torneio">
        <p className="text-sm text-[var(--ink-soft)]">Carregando o evento...</p>
      </PublicShell>
    );
  }

  const open = event.status === "signups_open";

  return (
    <PublicShell title="Pelada e torneio">
      <div className="space-y-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={BADGE_TONE[event.status]}>{STATUS_LABEL[event.status]}</Badge>
            <Badge tone="neutral">{TYPE_LABEL[event.eventType]}</Badge>
          </div>
          <h1 className="mt-2 font-[var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-tight sm:text-5xl">
            {event.title}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--ink-soft)]">
            <CalendarDays size={15} aria-hidden="true" />
            {formatEventDate(event.scheduledAt)}
          </p>
        </div>

        {event.description && <Card padding="sm"><p className="text-sm">{event.description}</p></Card>}
        {event.formatNotes && (
          <p className="text-sm text-[var(--ink-soft)]">
            <strong className="font-semibold text-[var(--ink)]">Formato:</strong> {event.formatNotes}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Vacancies label="Linha" confirmed={event.lineConfirmed} limit={event.lineLimit} waiting={event.lineWaiting} />
          <Vacancies label="Goleiros" confirmed={event.goalkeeperConfirmed} limit={event.goalkeeperLimit} waiting={event.goalkeeperWaiting} />
        </div>

        {error && <Alert tone="error">{error}</Alert>}

        {!open && (
          <Alert>
            {event.status === "scheduled"
              ? "As inscrições ainda não abriram. Volte mais perto da data."
              : event.status === "cancelled"
                ? "Este evento foi cancelado."
                : "As inscrições para este evento já fecharam."}
          </Alert>
        )}

        {open && !user && (
          <Card className="text-center">
            <p className="text-sm text-[var(--ink-soft)]">Entre na sua conta para marcar presença nesta lista.</p>
            <Button className="mt-3" onClick={() => (window.location.href = "/")}>
              Entrar ou criar conta
            </Button>
          </Card>
        )}

        {open && user && mySignup && (
          <Card className="space-y-3">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Check size={16} className="text-[var(--brand)]" aria-hidden="true" />
              {mySignup.status === "confirmed"
                ? "Presença confirmada."
                : `Na lista de espera${mySignup.waitlistPosition ? ` · posição ${mySignup.waitlistPosition}` : ""}.`}
            </p>
            <Button variant="danger" fullWidth disabled={busy} icon={<X size={15} />} onClick={() => void withdraw()}>
              Desistir da pelada
            </Button>
          </Card>
        )}

        <EventParticipants
          eventId={eventId}
          canManage={user?.role === "admin"}
          canAdd={canAdminAddParticipant(event.status)}
          onChanged={() => void refresh()}
        />

        {open && user && !mySignup && (
          <Card className="space-y-3">
            <Checkbox checked={wantsGoalkeeper} onChange={setWantsGoalkeeper} label="Quero jogar de goleiro" />
            <Button fullWidth disabled={busy} icon={<Users size={15} />} onClick={() => void confirm()}>
              {busy ? "Confirmando..." : "Confirmar presença"}
            </Button>
          </Card>
        )}
      </div>
    </PublicShell>
  );
}
