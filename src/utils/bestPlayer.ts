import type { MatchRecord } from "../types/player";

export interface BestPlayerEntry {
  key: string;
  name: string;
  goals: number;
  assists: number;
  /** Participações em gols: a soma de gols e assistências. */
  value: number;
}

/**
 * Melhor jogador do dia por participação em gols (G+A).
 *
 * A escolha da régua é deliberada. Um "score" com pesos — gol vale 3,
 * assistência vale 2, vitória vale 1 — seria invenção: ninguém na pelada
 * concordaria com os números, e o card viraria uma caixa-preta que só o app
 * entende. Participação em gols é métrica de futebol que já existe, qualquer
 * um confere na mão, e o card mostra o detalhe (2G 1A) junto do total.
 *
 * O desempate é por gols: entre dois com a mesma participação, quem finalizou
 * vem antes de quem só serviu. O nome fecha a ordem para a lista não dançar.
 */
export function calculateBestPlayers(matches: MatchRecord[]): BestPlayerEntry[] {
  const byPlayer = new Map<string, BestPlayerEntry>();

  const ensure = (key: string, name: string) => {
    const existing = byPlayer.get(key);
    if (existing) return existing;
    const created: BestPlayerEntry = { key, name: name || key, goals: 0, assists: 0, value: 0 };
    byPlayer.set(key, created);
    return created;
  };

  matches
    .filter((match) => match.status === "finished")
    .forEach((match) => {
      (match.goals || []).forEach((goal) => {
        if (goal.playerKey) {
          const scorer = ensure(goal.playerKey, goal.playerName || "");
          scorer.goals += 1;
          scorer.value += 1;
        }
        if (goal.assistPlayerKey) {
          const assistant = ensure(goal.assistPlayerKey, goal.assistPlayerName || "");
          assistant.assists += 1;
          assistant.value += 1;
        }
      });
    });

  return [...byPlayer.values()].sort(
    (left, right) =>
      right.value - left.value || right.goals - left.goals || left.name.localeCompare(right.name, "pt-BR")
  );
}
