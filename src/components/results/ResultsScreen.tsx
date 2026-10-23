import { Medal } from "lucide-react";
import type { MatchRecord, SavedDraw } from "../../types/player";
import { calculateDayAssists, calculateDayScorers, calculateDayStandings } from "../../utils/dayResults";
import { Podium } from "../ui/Podium";
import { ChampionHero } from "./ChampionHero";
import { DayStandingsTable } from "./DayStandingsTable";
import { MatchResultsList } from "./MatchResultsList";
import { ShareWidgets } from "./ShareWidgets";

interface ResultsScreenProps {
  draw: SavedDraw;
  matches: MatchRecord[];
}

export function ResultsScreen({ draw, matches }: ResultsScreenProps) {
  const standings = calculateDayStandings(draw.teams, matches);
  const scorers = calculateDayScorers(matches);
  const assists = calculateDayAssists(matches);
  const date = draw.createdAt ? new Date(draw.createdAt).toLocaleDateString("pt-BR") : null;

  return (
    <div className="anim-fade-up space-y-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">Resultados</p>
        <h2 className="mt-1 text-2xl font-black tracking-tight">{draw.title || "Pelada"}</h2>
        <p className="mt-1 text-sm text-zinc-500">
          {date ? `${date} · ` : ""}
          {draw.teams.length} times · {matches.length} partida{matches.length === 1 ? "" : "s"}
        </p>
      </div>

      <ChampionHero standings={standings} />
      <ShareWidgets drawTitle={draw.title || "Pelada"} champion={standings[0]} topScorer={scorers[0]} />
      <DayStandingsTable standings={standings} teams={draw.teams} />
      <Podium icon={Medal} title="Artilharia do dia" unit="gols" entries={scorers} emptyMessage="Ainda não há gols registrados." />
      <Podium icon={Medal} title="Assistências do dia" unit="assist." entries={assists} emptyMessage="Ainda não há assistências registradas." />
      <MatchResultsList matches={matches} teams={draw.teams} />
    </div>
  );
}
