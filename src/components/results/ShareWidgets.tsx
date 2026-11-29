import { Share2 } from "lucide-react";
import { useState } from "react";
import type { Club } from "../../types/club";
import type { Team } from "../../types/player";
import type { MatchRecord } from "../../types/player";
import { calculateBestPlayers } from "../../utils/bestPlayer";
import type { DayLeaderboardEntry, DayStanding } from "../../utils/dayResults";
import { teamColorHex } from "../../utils/teamColors";
import {
  drawBestPlayerCard,
  drawChampionCard,
  drawRecapCard,
  drawRunnerUpCard,
  drawStandingsCard,
  drawTopAssistCard,
  drawTopScorerCard,
  type CardFormat,
} from "../../utils/storyCard";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";
import { ShareCard } from "./ShareCard";

interface ShareWidgetsProps {
  drawTitle: string;
  teams: Team[];
  standings: DayStanding[];
  topScorer?: DayLeaderboardEntry;
  topAssist?: DayLeaderboardEntry;
  clubs?: Club[];
  matches?: MatchRecord[];
}

const FORMATS: { key: CardFormat; label: string; hint: string }[] = [
  { key: "story", label: "Story", hint: "9:16" },
  { key: "feed", label: "Feed", hint: "4:5" },
];

export function ShareWidgets({ drawTitle, teams, standings, topScorer, topAssist, clubs = [], matches = [] }: ShareWidgetsProps) {
  const [format, setFormat] = useState<CardFormat>("story");

  const champion = standings[0];
  const runnerUp = standings[1];
  const bestPlayer = calculateBestPlayers(matches)[0];
  if (!champion && !topScorer && !topAssist) return null;

  const crestOf = (teamId?: string) => {
    const clubId = teams.find((team) => team.id === teamId)?.clubId;
    return clubs.find((club) => club.id === clubId)?.crest ?? null;
  };
  const colorOf = (standing: DayStanding) =>
    teamColorHex(standing.team.color, teams.findIndex((team) => team.id === standing.team.id));

  return (
    <Card className="anim-fade-up">
      <SectionHeader
        icon={Share2}
        title="Cards para divulgar"
        subtitle="Baixe e publique, ou cole por cima da foto do time"
        action={
          <div className="flex gap-1" role="group" aria-label="Formato do card">
            {FORMATS.map(({ key, label, hint }) => (
              <button
                key={key}
                type="button"
                onClick={() => setFormat(key)}
                aria-pressed={format === key}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  format === key
                    ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]"
                    : "border-[var(--border)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
                }`}
              >
                {label} <span className="font-[var(--font-mono)] opacity-70">{hint}</span>
              </button>
            ))}
          </div>
        }
      />
      <div className="mt-4 flex flex-wrap justify-center gap-4">
        {champion && (
          <ShareCard
            label="Campeão"
            format={format}
            filename={`campeao-${drawTitle}.png`}
            shareTitle="Campeão"
            shareText={`${champion.team.name} é o campeão da ${drawTitle}!`}
            draw={(canvas) =>
              drawChampionCard(canvas, {
                teamName: champion.team.name || "Time",
                wins: champion.wins,
                draws: champion.draws,
                losses: champion.losses,
                drawTitle,
                format,
                crest: crestOf(champion.team.id),
              })
            }
          />
        )}
        {runnerUp && (
          <ShareCard
            label="Vice-campeão"
            format={format}
            filename={`vice-${drawTitle}.png`}
            shareTitle="Vice-campeão"
            shareText={`${runnerUp.team.name} ficou com o vice na ${drawTitle}.`}
            draw={(canvas) =>
              drawRunnerUpCard(canvas, {
                teamName: runnerUp.team.name || "Time",
                wins: runnerUp.wins,
                draws: runnerUp.draws,
                losses: runnerUp.losses,
                drawTitle,
                format,
                crest: crestOf(runnerUp.team.id),
              })
            }
          />
        )}
        {topScorer && (
          <ShareCard
            label="Artilheiro"
            format={format}
            filename={`artilheiro-${drawTitle}.png`}
            shareTitle="Artilheiro"
            shareText={`${topScorer.name} é o artilheiro da ${drawTitle} com ${topScorer.value} gol(s)!`}
            draw={(canvas) =>
              drawTopScorerCard(canvas, { playerName: topScorer.name || "Jogador", goals: topScorer.value, drawTitle, format })
            }
          />
        )}
        {bestPlayer && bestPlayer.value > (topScorer?.value ?? 0) && (
          <ShareCard
            label="Melhor em campo"
            format={format}
            filename={`melhor-${drawTitle}.png`}
            shareTitle="Melhor em campo"
            shareText={`${bestPlayer.name} participou de ${bestPlayer.value} gol(s) na ${drawTitle}: ${bestPlayer.goals}G e ${bestPlayer.assists}A.`}
            draw={(canvas) =>
              drawBestPlayerCard(canvas, {
                playerName: bestPlayer.name || "Jogador",
                goals: bestPlayer.goals,
                assists: bestPlayer.assists,
                drawTitle,
                format,
              })
            }
          />
        )}
        {topAssist && (
          <ShareCard
            label="Garçom"
            format={format}
            filename={`assistencias-${drawTitle}.png`}
            shareTitle="Garçom do dia"
            shareText={`${topAssist.name} lidera as assistências na ${drawTitle} com ${topAssist.value}!`}
            draw={(canvas) =>
              drawTopAssistCard(canvas, { playerName: topAssist.name || "Jogador", assists: topAssist.value, drawTitle, format })
            }
          />
        )}
        {champion && (
          <ShareCard
            label="Como terminou"
            format={format}
            filename={`resumo-${drawTitle}.png`}
            shareTitle="Como terminou"
            shareText={`${champion.team.name} campeão da ${drawTitle}!`}
            draw={(canvas) =>
              drawRecapCard(canvas, {
                championName: champion.team.name || "Time",
                runnerUpName: runnerUp?.team.name ?? null,
                topScorerName: topScorer?.name ?? null,
                topScorerGoals: topScorer?.value ?? 0,
                drawTitle,
                format,
                championCrest: crestOf(champion.team.id),
                runnerUpCrest: crestOf(runnerUp?.team.id),
              })
            }
          />
        )}
        {standings.length > 1 && (
          <ShareCard
            label="Classificação"
            format={format}
            filename={`classificacao-${drawTitle}.png`}
            shareTitle="Classificação final"
            shareText={`Confira a classificação da ${drawTitle}!`}
            draw={(canvas) =>
              drawStandingsCard(canvas, {
                drawTitle,
                format,
                rows: standings.map((standing) => ({
                  name: standing.team.name || "Time",
                  wins: standing.wins,
                  colorHex: colorOf(standing),
                  crest: crestOf(standing.team.id),
                })),
              })
            }
          />
        )}
      </div>
    </Card>
  );
}
