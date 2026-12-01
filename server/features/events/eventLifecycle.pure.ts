/**
 * Ciclo de vida de um evento, sem banco e sem Express, para poder ser testado
 * direto. O enum espelha `event_status` no schema.
 *
 *   scheduled ──► signups_open ──► in_progress ──► finished
 *       │              │                │
 *       └──────────────┴────────────────┴──► cancelled
 *
 * `finished` e `cancelled` são terminais: o histórico de um evento que já
 * aconteceu não se reescreve, e um cancelado some do fluxo sem levar junto os
 * resultados que gerou.
 */
export const EVENT_STATUSES = ["scheduled", "signups_open", "in_progress", "finished", "cancelled"] as const;

export type EventStatus = (typeof EVENT_STATUSES)[number];

/**
 * Tabela explícita em vez de condicional encadeada: ler a linha é ler a regra,
 * e um destino novo é uma entrada a mais, não uma ramificação a mais.
 */
const TRANSITIONS: Record<EventStatus, readonly EventStatus[]> = {
  // Pelada tocada só pela lista do WhatsApp pula a etapa de inscrição.
  scheduled: ["signups_open", "in_progress", "cancelled"],
  signups_open: ["in_progress", "cancelled"],
  in_progress: ["finished", "cancelled"],
  finished: [],
  cancelled: [],
};

export function canTransition(from: EventStatus, to: EventStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function isTerminal(status: EventStatus): boolean {
  return TRANSITIONS[status].length === 0;
}

/**
 * Se o admin ainda pode lançar na mão quem confirmou pelo WhatsApp.
 *
 * Não é a mesma pergunta que "a inscrição está aberta". Fechar a lista
 * encerra o cadastro pelo link — que é do jogador —, e o admin continua
 * precisando anotar quem apareceu em cima da hora. Só evento encerrado
 * trava a lista, porque aí o histórico já está escrito.
 */
export function canAdminAddParticipant(status: EventStatus): boolean {
  return !isTerminal(status);
}

/** Destinos válidos a partir de um estado, para a UI não oferecer o impossível. */
export function nextStatuses(status: EventStatus): EventStatus[] {
  return [...TRANSITIONS[status]];
}

/** O mínimo que `pickActiveEvent` precisa; o repositório entrega linhas maiores. */
export interface ActiveCandidate {
  id: string;
  status: EventStatus;
  scheduledAt: Date | null;
  createdAt: Date;
}

/** Quanto menor, mais "ativo". Terminal fica de fora antes de chegar aqui. */
const ACTIVITY_RANK: Record<EventStatus, number> = {
  in_progress: 0,
  signups_open: 1,
  scheduled: 2,
  finished: 99,
  cancelled: 99,
};

/**
 * Escolhe o evento que a aplicação abre por padrão.
 *
 * Nada impede dois eventos em andamento ao mesmo tempo, então a regra precisa
 * ser total e estável — "o primeiro que o banco devolver" daria telas
 * diferentes para a mesma base. A ordem é: quem está rolando, depois inscrição
 * aberta, depois agendado; dentro do mesmo estado, a data marcada mais próxima;
 * sem data marcada, o criado por último; e o id como critério final, para o
 * resultado não depender da ordem de entrada.
 */
export function pickActiveEvent<T extends ActiveCandidate>(events: T[]): T | null {
  const candidates = events.filter((event) => !isTerminal(event.status));
  if (candidates.length === 0) return null;

  return [...candidates].sort((left, right) => {
    const byStatus = ACTIVITY_RANK[left.status] - ACTIVITY_RANK[right.status];
    if (byStatus !== 0) return byStatus;

    // Quem tem data marcada vem antes de quem não tem.
    if (left.scheduledAt && right.scheduledAt) {
      const byDate = left.scheduledAt.getTime() - right.scheduledAt.getTime();
      if (byDate !== 0) return byDate;
    } else if (left.scheduledAt !== right.scheduledAt) {
      return left.scheduledAt ? -1 : 1;
    }

    const byCreation = right.createdAt.getTime() - left.createdAt.getTime();
    return byCreation !== 0 ? byCreation : left.id.localeCompare(right.id);
  })[0];
}
