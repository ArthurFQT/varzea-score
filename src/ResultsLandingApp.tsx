import { useEffect, useState } from "react";
import { PublicShell } from "./components/layout/PublicShell";
import { PastDrawsList } from "./components/results/PastDrawsList";
import { Alert } from "./components/ui/Alert";
import type { DrawSummary } from "./types/player";
import { listDraws } from "./utils/drawApi";

export default function ResultsLandingApp() {
  const [draws, setDraws] = useState<DrawSummary[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let active = true;

    listDraws()
      .then((list) => {
        if (!active) return;
        setDraws(list);
        setStatus("ready");
      })
      .catch((error) => {
        console.error("Nao foi possivel carregar as peladas", error);
        if (active) setStatus("error");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicShell>
      <div className="anim-fade-up space-y-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand)]">Resultados</p>
          <h2 className="mt-1 font-[var(--font-display)] text-3xl font-semibold tracking-tight">Acompanhe as peladas</h2>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            Campeão do dia, artilharia e o placar de cada pelada. Escolha uma data abaixo para ver os resultados.
          </p>
        </div>

        {status === "loading" && <Alert>Carregando peladas...</Alert>}
        {status === "error" && <Alert tone="warning">Não foi possível carregar a lista agora. Tente novamente.</Alert>}
        {status === "ready" && <PastDrawsList draws={draws} />}
      </div>
    </PublicShell>
  );
}
