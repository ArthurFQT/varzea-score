import type { EventStatus } from "../types/event";

/** Evento encerrado: histórico escrito, nada mais entra. */
const TERMINAL: readonly EventStatus[] = ["finished", "cancelled"];

/**
 * Se o admin ainda pode lançar na mão quem confirmou pelo WhatsApp.
 *
 * Pergunta diferente de "a inscrição está aberta": fechar a lista encerra o
 * cadastro pelo link, que é do jogador. O admin continua anotando quem
 * apareceu em cima da hora, senão a pelada começa com gente fora da lista.
 * Espelha `canAdminAddParticipant` do servidor, que é quem de fato decide.
 */
export function canAdminAddParticipant(status: EventStatus): boolean {
  return !TERMINAL.includes(status);
}
