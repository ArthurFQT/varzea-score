import type { SignupWindow, Team } from "../types/player";

const TEAM_EMOJI = ["🟢", "🔵", "🟡", "🔴", "🟣", "🟠"];

export function starString(count: number): string {
  return "⭐".repeat(Math.max(0, Math.min(5, count)));
}

/** Monta o texto pronto para colar no grupo do WhatsApp. */
export function buildShareText(teams: Team[], includeGoalkeepers: boolean): string {
  const lines = ["⚽ *TIMES SORTEADOS*", ""];

  teams.forEach((team, i) => {
    const emoji = TEAM_EMOJI[i % TEAM_EMOJI.length];
    lines.push(`${emoji} *TIME ${i + 1}*`);
    team.players.forEach((player, idx) => {
      lines.push(`${idx + 1}. ${player.name}`);
    });
    if (includeGoalkeepers && team.goalkeeper) {
      lines.push(`🧤 Goleiro: ${team.goalkeeper.name}`);
    }
    lines.push("");
  });

  lines.push("Estrelas por time: " + teams.map((t, i) => `T${i + 1}: ${t.totalStars}⭐`).join(" | "));

  return lines.join("\n");
}

/** Monta o texto pronto para colar no grupo do WhatsApp convidando para a lista de presença. */
export function buildSignupShareText(signupWindow: SignupWindow, url: string): string {
  return `Fala pessoal! Lista aberta para a pelada de ${signupWindow.title}. Acesse o link para garantir sua vaga: ${url}`;
}
