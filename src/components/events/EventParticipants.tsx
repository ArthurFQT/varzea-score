import { Clock, Trash2, UserPlus } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { SignupRow } from "../../types/player";
import * as signupApi from "../../utils/signupApi";
import { Alert } from "../ui/Alert";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Checkbox } from "../ui/Checkbox";
import { TextField } from "../ui/TextField";

interface EventParticipantsProps {
  eventId: string;
  /** Só admin enxerga nomes e mexe na lista. */
  canManage: boolean;
  /** Se o formulário de lançar nome na mão aparece. Ver `canAdminAddParticipant`. */
  canAdd: boolean;
  onChanged: () => void;
}

/**
 * A lista de participantes do evento, para o admin.
 *
 * Existe porque nem todo mundo da pelada tem conta: quem confirma pelo
 * WhatsApp precisa constar aqui do mesmo jeito. Convidado entra pela mesma
 * porta das demais inscrições, inclusive limite de vaga e fila de espera —
 * uma lista com duas regras conforme a origem seria pior que não ter lista.
 */
export function EventParticipants({ eventId, canManage, canAdd, onChanged }: EventParticipantsProps) {
  const [rows, setRows] = useState<SignupRow[] | null>(null);
  const [name, setName] = useState("");
  const [wantsGoalkeeper, setWantsGoalkeeper] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setRows(await signupApi.listSignups(eventId));
      setError(null);
    } catch {
      setError("Não deu para carregar a lista.");
    }
  }, [eventId]);

  useEffect(() => {
    if (!canManage) return;
    let active = true;
    signupApi
      .listSignups(eventId)
      .then((list) => active && setRows(list))
      .catch(() => active && setError("Não deu para carregar a lista."));
    return () => {
      active = false;
    };
  }, [eventId, canManage]);

  if (!canManage) return null;

  async function addGuest(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await signupApi.addGuest(eventId, name.trim(), wantsGoalkeeper);
      setName("");
      setWantsGoalkeeper(false);
      await refresh();
      onChanged();
    } catch (addError) {
      setError(addError instanceof Error ? addError.message : "Não deu para adicionar.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(signupId: string) {
    setBusy(true);
    try {
      await signupApi.removeSignup(signupId);
      await refresh();
      onChanged();
    } catch {
      setError("Não deu para remover.");
    } finally {
      setBusy(false);
    }
  }

  const confirmed = rows?.filter((row) => row.status === "confirmed") ?? [];
  const waiting = rows?.filter((row) => row.status === "waiting") ?? [];

  function renderRow(row: SignupRow) {
    return (
      <li key={row.signupId} className="flex items-center gap-2 py-2.5">
        <span className="min-w-0 flex-1 truncate text-sm">
          {row.userName || row.guestName || "Sem nome"}
          {!row.userId && <span className="ml-1.5 text-[11px] text-[var(--ink-soft)]">adicionado na mão</span>}
        </span>
        {row.wantsGoalkeeper && <Badge tone="neutral">Goleiro</Badge>}
        <Button
          size="sm"
          variant="ghost"
          disabled={busy}
          icon={<Trash2 size={14} />}
          onClick={() => void remove(row.signupId)}
        >
          <span className="sr-only">Remover da lista</span>
        </Button>
      </li>
    );
  }

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-semibold">Lista de participantes</h2>
        <p className="text-xs text-[var(--ink-soft)]">
          Quem confirmou pelo site e quem você adicionou pelo WhatsApp, na mesma lista.
        </p>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      {rows === null ? (
        <p className="text-sm text-[var(--ink-soft)]">Carregando...</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-[var(--ink-soft)]">Ninguém na lista ainda.</p>
      ) : (
        <>
          <ul className="divide-y divide-dashed divide-[var(--border)]">{confirmed.map(renderRow)}</ul>
          {waiting.length > 0 && (
            <div className="chalk-divider pt-3">
              <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                <Clock size={13} aria-hidden="true" /> Lista de espera
              </p>
              <ul className="divide-y divide-dashed divide-[var(--border)]">{waiting.map(renderRow)}</ul>
            </div>
          )}
        </>
      )}

      {canAdd && (
        <form onSubmit={addGuest} className="chalk-divider space-y-3 pt-4">
          <TextField
            label="Adicionar quem confirmou pelo WhatsApp"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nome do jogador"
            maxLength={160}
          />
          <Checkbox checked={wantsGoalkeeper} onChange={setWantsGoalkeeper} label="É goleiro" />
          <Button type="submit" fullWidth disabled={busy || !name.trim()} icon={<UserPlus size={15} />}>
            Adicionar à lista
          </Button>
        </form>
      )}
    </Card>
  );
}
