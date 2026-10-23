import { useEffect, useState } from "react";
import { PublicShell } from "./components/layout/PublicShell";
import { Alert } from "./components/ui/Alert";
import type { MatchRecord, SavedDraw } from "./types/player";
import { loadDraw } from "./utils/drawApi";
import { loadMatches } from "./utils/matchApi";

interface ResultsAppProps {
  drawEventId: string;
}

export default function ResultsApp({ drawEventId }: ResultsAppProps) {
  const [draw, setDraw] = useState<SavedDraw | null>(null);
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "not-found" | "error">("loading");

  useEffect(() => {
    let active = true;

    Promise.all([loadDraw(drawEventId), loadMatches(drawEventId)])
      .then(([savedDraw, drawMatches]) => {
        if (!active) return;
        if (!savedDraw) {
          setStatus("not-found");
          return;
        }
        setDraw(savedDraw);
        setMatches(drawMatches);
        setStatus("ready");
      })
      .catch((error) => {
        console.error("Nao foi possivel carregar os resultados", error);
        if (active) setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [drawEventId]);

  return (
    <PublicShell>
      {status === "loading" && <Alert>Carregando resultados...</Alert>}
      {status === "not-found" && <Alert tone="warning">Sorteio nao encontrado. Confira o link com o organizador.</Alert>}
      {status === "error" && <Alert tone="warning">Nao foi possivel carregar os resultados agora. Tente novamente.</Alert>}
      {status === "ready" && draw && (
        <div className="anim-fade-up space-y-4">
          <h2 className="text-xl font-black tracking-tight">{draw.title || "Pelada"}</h2>
          <p className="text-sm text-zinc-400">
            {draw.teams.length} times - {matches.length} partida(s) registrada(s)
          </p>
        </div>
      )}
    </PublicShell>
  );
}
