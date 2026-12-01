import { describe, expect, test } from "vitest";
import {
  EVENT_STATUSES,
  canTransition,
  canAdminAddParticipant,
  isTerminal,
  nextStatuses,
  pickActiveEvent,
  type EventStatus,
} from "./eventLifecycle.pure.js";

describe("canTransition", () => {
  test("abre inscrições de um evento agendado", () => {
    expect(canTransition("scheduled", "signups_open")).toBe(true);
  });

  test("põe em andamento um evento com inscrições abertas", () => {
    expect(canTransition("signups_open", "in_progress")).toBe(true);
  });

  test("finaliza um evento em andamento", () => {
    expect(canTransition("in_progress", "finished")).toBe(true);
  });

  test("deixa começar sem passar por inscrições", () => {
    // Pelada organizada só pela lista do WhatsApp nunca abre inscrição no site.
    expect(canTransition("scheduled", "in_progress")).toBe(true);
  });

  test("cancela a partir de qualquer estado não terminal", () => {
    expect(canTransition("scheduled", "cancelled")).toBe(true);
    expect(canTransition("signups_open", "cancelled")).toBe(true);
    expect(canTransition("in_progress", "cancelled")).toBe(true);
  });

  test("recusa qualquer saída de finished, porque histórico não se reescreve", () => {
    EVENT_STATUSES.forEach((to) => expect(canTransition("finished", to)).toBe(false));
  });

  test("recusa qualquer saída de cancelled", () => {
    EVENT_STATUSES.forEach((to) => expect(canTransition("cancelled", to)).toBe(false));
  });

  test("recusa voltar no tempo", () => {
    expect(canTransition("in_progress", "scheduled")).toBe(false);
    expect(canTransition("in_progress", "signups_open")).toBe(false);
    expect(canTransition("signups_open", "scheduled")).toBe(false);
  });

  test("recusa transição para o próprio estado", () => {
    EVENT_STATUSES.forEach((status) => expect(canTransition(status, status)).toBe(false));
  });

  test("recusa pular direto de agendado para finalizado", () => {
    // Finalizar é consequência de ter acontecido; sem passar por in_progress
    // não há partida nenhuma para encerrar.
    expect(canTransition("scheduled", "finished")).toBe(false);
  });
});

describe("isTerminal", () => {
  test("finished e cancelled são terminais", () => {
    expect(isTerminal("finished")).toBe(true);
    expect(isTerminal("cancelled")).toBe(true);
  });

  test("os demais não são", () => {
    expect(isTerminal("scheduled")).toBe(false);
    expect(isTerminal("signups_open")).toBe(false);
    expect(isTerminal("in_progress")).toBe(false);
  });
});

describe("nextStatuses", () => {
  test("lista só os destinos válidos, para a UI não oferecer o impossível", () => {
    expect(nextStatuses("scheduled").sort()).toEqual(["cancelled", "in_progress", "signups_open"]);
    expect(nextStatuses("in_progress").sort()).toEqual(["cancelled", "finished"]);
  });

  test("não oferece saída de estado terminal", () => {
    expect(nextStatuses("finished")).toEqual([]);
    expect(nextStatuses("cancelled")).toEqual([]);
  });

  test("concorda com canTransition em todos os pares", () => {
    EVENT_STATUSES.forEach((from) => {
      EVENT_STATUSES.forEach((to) => {
        expect(nextStatuses(from).includes(to)).toBe(canTransition(from, to));
      });
    });
  });
});

describe("pickActiveEvent", () => {
  const ev = (id: string, status: EventStatus, scheduledAt: string | null, createdAt: string) => ({
    id,
    status,
    scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    createdAt: new Date(createdAt),
  });

  test("devolve null sem eventos", () => {
    expect(pickActiveEvent([])).toBeNull();
  });

  test("prefere o que está em andamento", () => {
    const picked = pickActiveEvent([
      ev("aberto", "signups_open", "2026-12-01", "2026-11-01"),
      ev("rolando", "in_progress", "2026-12-20", "2026-10-01"),
    ]);
    expect(picked?.id).toBe("rolando");
  });

  test("entre dois em andamento, fica com o que começou por último", () => {
    // Dois ao mesmo tempo é possível e a regra não pode ser "o primeiro que vier".
    const picked = pickActiveEvent([
      ev("velho", "in_progress", null, "2026-10-01"),
      ev("novo", "in_progress", null, "2026-11-01"),
    ]);
    expect(picked?.id).toBe("novo");
  });

  test("sem nada em andamento, pega a inscrição aberta de data mais próxima", () => {
    const picked = pickActiveEvent([
      ev("longe", "signups_open", "2026-12-25", "2026-11-01"),
      ev("perto", "signups_open", "2026-12-02", "2026-11-01"),
    ]);
    expect(picked?.id).toBe("perto");
  });

  test("inscrição aberta sem data perde para uma com data", () => {
    const picked = pickActiveEvent([
      ev("sem data", "signups_open", null, "2026-11-20"),
      ev("com data", "signups_open", "2026-12-02", "2026-11-01"),
    ]);
    expect(picked?.id).toBe("com data");
  });

  test("ignora finalizado e cancelado", () => {
    expect(pickActiveEvent([
      ev("f", "finished", "2026-12-01", "2026-11-01"),
      ev("c", "cancelled", "2026-12-02", "2026-11-02"),
    ])).toBeNull();
  });

  test("cai no agendado quando não há inscrição aberta", () => {
    const picked = pickActiveEvent([
      ev("agendado", "scheduled", "2026-12-20", "2026-11-01"),
      ev("fim", "finished", "2026-11-05", "2026-11-02"),
    ]);
    expect(picked?.id).toBe("agendado");
  });

  test("é estável: a ordem de entrada não muda a escolha", () => {
    const a = ev("a", "signups_open", "2026-12-02", "2026-11-01");
    const b = ev("b", "signups_open", "2026-12-02", "2026-11-05");
    expect(pickActiveEvent([a, b])?.id).toBe(pickActiveEvent([b, a])?.id);
  });
});

describe("canAdminAddParticipant", () => {
  test("deixa o admin lançar nome de WhatsApp antes e durante a pelada", () => {
    // Fechar a lista encerra a inscrição pelo link, não o direito do admin de
    // anotar quem apareceu: em pelada chega gente depois do prazo.
    expect(canAdminAddParticipant("scheduled")).toBe(true);
    expect(canAdminAddParticipant("signups_open")).toBe(true);
    expect(canAdminAddParticipant("in_progress")).toBe(true);
  });

  test("não deixa mexer na lista de evento encerrado", () => {
    expect(canAdminAddParticipant("finished")).toBe(false);
    expect(canAdminAddParticipant("cancelled")).toBe(false);
  });
});
