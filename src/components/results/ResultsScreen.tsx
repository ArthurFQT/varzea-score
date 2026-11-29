import { Medal } from "lucide-react";
import { useEffect, useState } from "react";
import type { MatchRecord, SavedDraw } from "../../types/player";
import { calculateDayAssists, calculateDayScorers, calculateDayStandings } from "../../utils/dayResults";
import { defaultTeamName } from "../../utils/teamColors";
import { drawMatchScoreCard } from "../../utils/storyCard";
import { Modal } from "../ui/Modal";
import { Podium } from "../ui/Podium";
import { ChampionHero } from "./ChampionHero";
import { DayStandingsTable } from "./DayStandingsTable";
import { MatchResultsList } from "./MatchResultsList";
import { ShareCard } from "./ShareCard";
import { ShareWidgets } from "./ShareWidgets";
import type { Club } from "../../types/club";
import { listClubs } from "../../utils/clubApi";

interface ResultsScreenProps {
  draw: SavedDraw;
  matches: MatchRecord[];
}

export function ResultsScreen({ draw, matches }: ResultsScreenProps) {
  const [shareMatch, setShareMatch] = useState<MatchRecord | null>(null);
  // Leitura pública: a página de resultados não exige login.
  const [clubs, setClubs] = useState<Club[]>([]);
  useEffect(() => {
    let active = true;
    listClubs()
      .then((list) => active && setClubs(list))
      .catch(() => active && setClubs([]));
    return () => {
      active = false;
    };
  }, []);
  const crestOf = (teamId?: string | null) => {
    const clubId = draw.teams.find((team) => team.id === teamId)?.clubId;
    return clubs.find((club) => club.id === clubId)?.crest ?? null;
  };
  const standings = calculateDayStandings(draw.teams, matches);
  const scorers = calculateDayScorers(matches);
  const assists = calculateDayAssists(matches);
  const date = draw.createdAt ? new Date(draw.createdAt).toLocaleDateString("pt-BR") : null;
  const drawTitle = draw.title || "Pelada";

  const shareHomeTeam = shareMatch && draw.teams.find((team) => team.id === shareMatch.homeTeamId);
  const shareAwayTeam = shareMatch && draw.teams.find((team) => team.id === shareMatch.awayTeamId);

  return (
    <div className="anim-fade-up space-y-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand)]">Resultados</p>
        <h2 className="mt-1 font-[var(--font-display)] text-3xl font-semibold tracking-tight">{drawTitle}</h2>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          {date ? `${date} · ` : ""}
          {draw.teams.length} times · {matches.length} partida{matches.length === 1 ? "" : "s"}
        </p>
      </div>

      <ChampionHero standings={standings} clubs={clubs} teams={draw.teams} />
      <ShareWidgets drawTitle={drawTitle} teams={draw.teams} standings={standings} topScorer={scorers[0]} topAssist={assists[0]} clubs={clubs} matches={matches} />
      <DayStandingsTable standings={standings} teams={draw.teams} clubs={clubs} />
      <Podium icon={Medal} title="Artilharia do dia" unit="gols" entries={scorers} emptyMessage="Ainda não há gols registrados." />
      <Podium icon={Medal} title="Assistências do dia" unit="assist." entries={assists} emptyMessage="Ainda não há assistências registradas." />
      <MatchResultsList matches={matches} teams={draw.teams} onShare={setShareMatch} />

      {shareMatch && (
        <Modal title="Placar da partida" onClose={() => setShareMatch(null)}>
          <div className="flex justify-center">
            <ShareCard
              label="Placar da partida"
              filename={`placar-${drawTitle}.png`}
              shareTitle="Placar da partida"
              shareText={`${shareHomeTeam?.name || "Time"} ${shareMatch.homeScore} x ${shareMatch.awayScore} ${shareAwayTeam?.name || "Time"} — ${drawTitle}`}
              draw={(canvas) =>
                drawMatchScoreCard(canvas, {
                  homeTeamName: shareHomeTeam?.name || defaultTeamName(shareHomeTeam?.color, 0),
                  awayTeamName: shareAwayTeam?.name || defaultTeamName(shareAwayTeam?.color, 1),
                  homeScore: shareMatch.homeScore,
                  awayScore: shareMatch.awayScore,
                  finished: shareMatch.status === "finished",
                  drawTitle,
                  homeCrest: crestOf(shareMatch.homeTeamId),
                  awayCrest: crestOf(shareMatch.awayTeamId),
                })
              }
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
