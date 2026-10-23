import { Share2 } from "lucide-react";
import type { DayLeaderboardEntry, DayStanding } from "../../utils/dayResults";
import { drawChampionCard, drawTopScorerCard } from "../../utils/storyCard";
import { Card } from "../ui/Card";
import { SectionHeader } from "../ui/SectionHeader";
import { ShareCard } from "./ShareCard";

interface ShareWidgetsProps {
  drawTitle: string;
  champion?: DayStanding;
  topScorer?: DayLeaderboardEntry;
}

export function ShareWidgets({ drawTitle, champion, topScorer }: ShareWidgetsProps) {
  if (!champion && !topScorer) return null;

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
      </div>
    </Card>
  );
}
