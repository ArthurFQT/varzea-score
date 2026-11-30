import { Pencil, Plus, Trash2, UsersRound } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { Club, ClubInput } from "../../types/club";
import { createClub, deleteClub, listClubs, updateClub } from "../../utils/clubApi";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { ScreenHeadline } from "../ui/ScreenHeadline";
import { ClubCrest } from "./ClubCrest";
import { ClubFormModal } from "./ClubFormModal";
import { ClubRosterModal } from "./ClubRosterModal";

export function ClubsScreen() {
  const [clubs, setClubs] = useState<Club[] | null>(null);
  const [editing, setEditing] = useState<Club | null>(null);
  const [creating, setCreating] = useState(false);
  const [rosterOf, setRosterOf] = useState<Club | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { confirm, dialog } = useConfirmDialog();

  const refresh = useCallback(async () => {
    setClubs(await listClubs());
  }, []);

  useEffect(() => {
    let active = true;
    listClubs()
      .then((list) => active && setClubs(list))
      .catch(() => active && setError("Não deu para carregar os clubes."));
    return () => {
      active = false;
    };
  }, []);

  async function save(input: ClubInput) {
    if (editing) await updateClub(editing.id, input);
    else await createClub(input);
    await refresh();
  }

  async function remove(club: Club) {
    const ok = await confirm({
      title: `Apagar ${club.name}?`,
      message:
        "As partidas e escalações continuam salvas; os times daquele clube só deixam de exibir o escudo. Não dá para desfazer.",
      confirmLabel: "Apagar clube",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteClub(club.id);
      await refresh();
    } catch {
      setError("Não deu para apagar o clube.");
    }
  }

  return (
    <>
      <ScreenHeadline
        eyebrow="Identidade"
        title="Clubes"
        className="mb-5"
        action={
          <Button onClick={() => setCreating(true)} icon={<Plus size={16} />}>
            Novo clube
          </Button>
        }
      />

      {error && (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      )}

      {clubs === null ? (
        <p className="text-sm text-[var(--ink-soft)]">Carregando os clubes...</p>
      ) : clubs.length === 0 ? (
        <Card className="text-center">
          <p className="text-sm text-[var(--ink-soft)]">
            Nenhum clube ainda. Clube é o time que atravessa eventos, com escudo e cores próprias — é o que aparece na
            tabela do torneio e nos cards de divulgação.
          </p>
        </Card>
      ) : (
        <Card padding="none">
          <ul className="divide-y divide-dashed divide-[var(--border)]">
            {clubs.map((club) => (
              <li key={club.id} className="flex items-center gap-3 px-3 py-3">
                <ClubCrest club={club} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{club.name}</span>
                  {club.shortName && (
                    <span className="block font-[var(--font-mono)] text-xs text-[var(--ink-soft)]">{club.shortName}</span>
                  )}
                </span>
                <Button size="sm" variant="secondary" icon={<UsersRound size={14} />} onClick={() => setRosterOf(club)}>
                  <span className="hidden sm:inline">Plantel</span>
                </Button>
                <Button size="sm" variant="secondary" icon={<Pencil size={14} />} onClick={() => setEditing(club)}>
                  <span className="hidden sm:inline">Editar</span>
                </Button>
                <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} onClick={() => void remove(club)}>
                  <span className="sr-only">Apagar {club.name}</span>
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {(creating || editing) && (
        <ClubFormModal
          club={editing ?? undefined}
          onSubmit={save}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      )}
      {rosterOf && <ClubRosterModal club={rosterOf} onClose={() => setRosterOf(null)} />}
      {dialog}
    </>
  );
}
