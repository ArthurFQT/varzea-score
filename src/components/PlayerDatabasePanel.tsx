import { Download, LoaderCircle, Trash2, Upload, Users, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useConfirmDialog } from "../hooks/useConfirmDialog";
import type { PlayerDatabase, PlayerPosition, Stars } from "../types/player";
import { downloadPlayerDatabase, parseImportedDatabase } from "../utils/playerStorage";
import { StarPicker } from "./StarPicker";
import { Alert } from "./ui/Alert";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { SectionHeader } from "./ui/SectionHeader";

interface PlayerDatabasePanelProps {
  db: PlayerDatabase;
  onUpdateStars: (key: string, stars: Stars) => void;
  onUpdatePosition: (key: string, preferredPosition: PlayerPosition) => void;
  onRemove: (key: string) => Promise<void>;
  onImport: (incoming: PlayerDatabase) => void;
  onClose: () => void;
}

export function PlayerDatabasePanel({ db, onUpdateStars, onUpdatePosition, onRemove, onImport, onClose }: PlayerDatabasePanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMessage, setImportMessage] = useState("");
  const [removeMessage, setRemoveMessage] = useState("");
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const { confirm, dialog: confirmDialog } = useConfirmDialog();

  const list = useMemo(
    () =>
      Object.entries(db)
        .map(([key, record]) => ({ key, ...record }))
        .sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name)),
    [db]
  );

  async function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // permite selecionar o mesmo arquivo de novo depois
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const { database, validCount, skippedCount } = parseImportedDatabase(parsed);

      if (validCount === 0) {
        setImportMessage("Arquivo inválido: nenhum jogador reconhecido.");
      } else {
        await onImport(database);
        setImportMessage(
          skippedCount > 0
            ? `${validCount} jogador(es) importado(s), ${skippedCount} ignorado(s).`
            : `${validCount} jogador(es) importado(s) com sucesso.`
        );
      }
    } catch (error) {
      console.error("Falha ao importar banco de jogadores", error);
      setImportMessage("Não foi possível ler esse arquivo. Confira se é o .json exportado pelo app.");
    }
    setTimeout(() => setImportMessage(""), 4000);
  }

  async function handleRemove(key: string, name: string) {
    const confirmed = await confirm({
      title: "Remover jogador",
      message: `Remover ${name} do banco de jogadores? O histórico, os times salvos e as estatísticas serão preservados.`,
      confirmLabel: "Remover",
      destructive: true,
    });
    if (!confirmed) return;
    setRemovingKey(key);
    setRemoveMessage("");
    try {
      await onRemove(key);
      setRemoveMessage(`${name} foi removido do banco. O histórico foi preservado.`);
    } catch (error) {
      console.error("Falha ao remover jogador", error);
      setRemoveMessage(`Não foi possível remover ${name}. Tente novamente.`);
    } finally {
      setRemovingKey(null);
    }
  }

  return (
    <Card className="anim-sheet-in mb-6">
      <SectionHeader
        icon={Users}
        title={`Banco de jogadores (${list.length})`}
        action={
          <button type="button" onClick={onClose} className="text-[var(--ink-soft)] hover:text-[var(--ink)]" aria-label="Fechar">
            <X size={16} />
          </button>
        }
      />

      <div className="mb-3 mt-4 flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => downloadPlayerDatabase(db)} disabled={list.length === 0}>
          <Download size={13} /> Exportar .json
        </Button>
        <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
          <Upload size={13} /> Importar .json
        </Button>
        <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleFileSelected} className="hidden" />
        {importMessage && <Alert className="w-full">{importMessage}</Alert>}
      </div>
      {removeMessage && (
        <Alert tone={removeMessage.startsWith("Não foi") ? "warning" : "success"} className="mb-3">
          {removeMessage}
        </Alert>
      )}
      <p className="mb-3 text-xs text-[var(--ink-soft)]">
        Exporte para compartilhar seu ranking com outra pessoa/dispositivo. Ao importar, jogadores novos são
        adicionados e os que já existem têm a nota atualizada pela do arquivo.
      </p>

      {list.length === 0 ? (
        <p className="text-sm text-[var(--ink-soft)]">Nenhum jogador cadastrado ainda.</p>
      ) : (
        <div className="anim-stagger max-h-72 divide-y divide-dashed divide-[var(--border)] overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] pr-1">
          {list.map((player) => (
            <div key={player.key} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
              <span className="min-w-28 flex-1 truncate text-sm">{player.name}</span>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePosition(player.key, player.preferredPosition === "goalkeeper" ? "line" : "goalkeeper")
                  }
                  className={`rounded-full border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    player.preferredPosition === "goalkeeper"
                      ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                      : "border-[var(--border)] text-[var(--ink-soft)]"
                  }`}
                  title="Alternar posição preferencial"
                >
                  {player.preferredPosition === "goalkeeper" ? "Goleiro" : "Linha"}
                </button>
                <StarPicker value={player.stars} onChange={(n) => onUpdateStars(player.key, n)} />
                <button
                  type="button"
                  aria-label={`Remover ${player.name}`}
                  disabled={removingKey !== null}
                  onClick={() => void handleRemove(player.key, player.name)}
                  className="grid min-h-11 min-w-11 place-items-center rounded-lg text-[var(--ink-soft)] transition-colors hover:bg-[var(--danger)]/10 hover:text-[var(--danger)] disabled:opacity-50"
                >
                  {removingKey === player.key ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {confirmDialog}
    </Card>
  );
}
