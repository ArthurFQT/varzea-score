import { Share2 } from "lucide-react";
import type { Team } from "../../types/player";
import type { DayLeaderboardEntry, DayStanding } from "../../utils/dayResults";
import { teamColorHex } from "../../utils/teamColors";
import { drawChampionCard, drawStandingsCard, drawTopAssistCard, drawTopScorerCard } from "../../utils/storyCard";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";
import { ShareCard } from "./ShareCard";

interface ShareWidgetsProps {
  drawTitle: string;
  teams: Team[];
  standings: DayStanding[];
  topScorer?: DayLeaderboardEntry;
  topAssist?: DayLeaderboardEntry;
}

export function ShareWidgets({ drawTitle, teams, standings, topScorer, topAssist }: ShareWidgetsProps) {
  const champion = standings[0];
  if (!champion && !topScorer && !topAssist) return null;

  return (
    <Card className="anim-fade-up">
      <SectionHeader
        icon={Share2}
        title="Figurinhas para o story"
        subtitle="Fundo transparente — baixe e cole por cima da foto do time no Instagram/WhatsApp"
      />
      <div className="mt-4 flex flex-wrap justify-center gap-4">
        {champion && (
          <ShareCard
            label="Campeão do dia"
            filename={`campeao-${drawTitle}.png`}
            shareTitle="Campeão do dia"
            shareText={`${champion.team.name} é o campeão do dia na ${drawTitle}!`}
            draw={(canvas) =>
              drawChampionCard(canvas, {
                teamName: champion.team.name || "Time",
                wins: champion.wins,
                draws: champion.draws,
                losses: champion.losses,
                drawTitle,
              })
            }
          />
        )}
        {topScorer && (
          <ShareCard
            label="Artilheiro do dia"
            filename={`artilheiro-${drawTitle}.png`}
            shareTitle="Artilheiro do dia"
            shareText={`${topScorer.name} é o artilheiro do dia na ${drawTitle} com ${topScorer.value} gol(s)!`}
            draw={(canvas) => drawTopScorerCard(canvas, { playerName: topScorer.name || "Jogador", goals: topScorer.value, drawTitle })}
          />
        )}
        {topAssist && (
          <ShareCard
            label="Assistências do dia"
            filename={`assistencias-${drawTitle}.png`}
            shareTitle="Assistências do dia"
            shareText={`${topAssist.name} lidera as assistências na ${drawTitle} com ${topAssist.value}!`}
            draw={(canvas) => drawTopAssistCard(canvas, { playerName: topAssist.name || "Jogador", assists: topAssist.value, drawTitle })}
          />
        )}
        {standings.length > 1 && (
          <ShareCard
            label="Classificação do dia"
            filename={`classificacao-${drawTitle}.png`}
            shareTitle="Classificação do dia"
            shareText={`Confira a classificação da ${drawTitle}!`}
            draw={(canvas) =>
              drawStandingsCard(canvas, {
                drawTitle,
                rows: standings.map((standing) => ({
                  name: standing.team.name || "Time",
                  wins: standing.wins,
                  colorHex: teamColorHex(standing.team.color, teams.findIndex((team) => team.id === standing.team.id)),
                })),
              })
            }
          />
        )}
      </div>
    </Card>
  );
}
