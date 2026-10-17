import { Download, LoaderCircle, Trash2, Upload, Users, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useConfirmDialog } from "../hooks/useConfirmDialog";
import type { PlayerDatabase, Stars } from "../types/player";
import { downloadPlayerDatabase, parseImportedDatabase } from "../utils/playerStorage";
import { StarPicker } from "./StarPicker";
import { Alert } from "./ui/Alert";

interface PlayerDatabasePanelProps {
  db: PlayerDatabase;
  onUpdateStars: (key: string, stars: Stars) => void;
  onRemove: (key: string) => Promise<void>;
  onImport: (incoming: PlayerDatabase) => void;
  onClose: () => void;
}

export function PlayerDatabasePanel({ db, onUpdateStars, onRemove, onImport, onClose }: PlayerDatabasePanelProps) {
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
    <div className="mb-6 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-sm flex items-center gap-2">
          <Users size={15} className="text-emerald-400" />
          Banco de jogadores ({list.length})
        </h2>
        <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
          <X size={16} />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <button
          onClick={() => downloadPlayerDatabase(db)}
          disabled={list.length === 0}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-zinc-950 transition-colors"
        >
          <Download size={13} /> Exportar .json
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 hover:bg-zinc-800 transition-colors"
        >
          <Upload size={13} /> Importar .json
        </button>
        <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleFileSelected} className="hidden" />
        {importMessage && <Alert className="w-full">{importMessage}</Alert>}
      </div>
      {removeMessage && (
        <Alert tone={removeMessage.startsWith("Não foi") ? "warning" : "success"} className="mb-3">
          {removeMessage}
        </Alert>
      )}
      <p className="text-xs text-zinc-600 mb-3">
        Exporte para compartilhar seu ranking com outra pessoa/dispositivo. Ao importar, jogadores novos são
        adicionados e os que já existem têm a nota atualizada pela do arquivo.
      </p>

      {list.length === 0 ? (
        <p className="text-zinc-500 text-sm">Nenhum jogador cadastrado ainda.</p>
      ) : (
        <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
          {list.map((player) => (
            <div key={player.key} className="flex items-center justify-between gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2">
              <span className="text-sm truncate">{player.name}</span>
              <div className="flex items-center gap-2 shrink-0">
                <StarPicker value={player.stars} onChange={(n) => onUpdateStars(player.key, n)} />
                <button
                  type="button"
                  aria-label={`Remover ${player.name}`}
                  disabled={removingKey !== null}
                  onClick={() => void handleRemove(player.key, player.name)}
                  className="grid min-h-11 min-w-11 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
                >
                  {removingKey === player.key ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {confirmDialog}
    </div>
  );
}
