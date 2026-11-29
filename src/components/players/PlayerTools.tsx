import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import type { PlayerAggregate, PlayerDatabase } from "../../types/player";
import {
  downloadPlayerDatabase,
  importPlayerDatabase,
  parseImportedDatabase,
} from "../../utils/playerStorage";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";

interface PlayerToolsProps {
  players: PlayerAggregate[];
  onImported: () => void;
}

/** O elenco em memória no formato de arquivo, que é o que o export grava. */
function toDatabase(players: PlayerAggregate[]): PlayerDatabase {
  return Object.fromEntries(
    players.map((player) => [
      player.key,
      { name: player.name, stars: player.stars, preferredPosition: player.preferredPosition },
    ])
  );
}

/**
 * Exportar e importar o elenco em .json. Veio do painel lateral antigo, que
 * duplicava a edição de notas que agora vive na própria tela de Elenco.
 */
export function PlayerTools({ players, onImported }: PlayerToolsProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  async function handleFile(file: File) {
    try {
      const result = parseImportedDatabase(JSON.parse(await file.text()));
      if (result.validCount === 0) {
        setStatus({ tone: "error", text: "Nenhum jogador válido no arquivo." });
        return;
      }
      await importPlayerDatabase(result.database);
      onImported();
      setStatus({
        tone: "success",
        text: `${result.validCount} jogador(es) importado(s)${
          result.skippedCount > 0 ? `; ${result.skippedCount} linha(s) ignorada(s)` : ""
        }.`,
      });
    } catch {
      setStatus({ tone: "error", text: "Arquivo inválido. Esperado um .json exportado por aqui." });
    }
  }

  return (
    <div className="mb-4">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          icon={<Download size={14} />}
          disabled={players.length === 0}
          onClick={() => downloadPlayerDatabase(toDatabase(players))}
        >
          Exportar .json
        </Button>
        <Button variant="secondary" size="sm" icon={<Upload size={14} />} onClick={() => fileInput.current?.click()}>
          Importar .json
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void handleFile(file);
          }}
        />
      </div>
      {status && (
        <Alert tone={status.tone} className="mt-3">
          {status.text}
        </Alert>
      )}
      <p className="mt-2 text-xs text-[var(--ink-soft)]">
        Leva o elenco para outro aparelho. Na importação, quem já existe tem a nota atualizada pelo arquivo.
      </p>
    </div>
  );
}
