import { describe, expect, test } from "vitest";
import type { EventStatus, EventSummary } from "../types/event";
import { groupEventsForDashboard } from "./eventGrouping";

function ev(id: string, status: EventStatus, scheduledAt: string | null, createdAt = "2026-11-01"): EventSummary {
  return {
    id, title: id, status, eventType: "pelada",
    scheduledAt, description: null, formatNotes: null,
    lineLimit: null, goalkeeperLimit: null,
    createdAt, startedAt: null, finishedAt: null, cancelledAt: null,
  };
}

describe("groupEventsForDashboard", () => {
  test("separa em andamento, próximos e encerrados", () => {
    const { live, upcoming, past } = groupEventsForDashboard([
      ev("rolando", "in_progress", null),
      ev("aberto", "signups_open", "2026-12-05"),
      ev("marcado", "scheduled", "2026-12-20"),
      ev("fim", "finished", "2026-10-01"),
      ev("cancelado", "cancelled", "2026-10-02"),
    ]);

    expect(live.map((e) => e.id)).toEqual(["rolando"]);
    expect(upcoming.map((e) => e.id)).toEqual(["aberto", "marcado"]);
    expect(past.map((e) => e.id)).toEqual(["cancelado", "fim"]);
  });

  test("ordena os próximos pela data marcada, do mais perto ao mais longe", () => {
    const { upcoming } = groupEventsForDashboard([
      ev("longe", "scheduled", "2026-12-25"),
      ev("perto", "scheduled", "2026-12-02"),
      ev("meio", "scheduled", "2026-12-10"),
    ]);

    expect(upcoming.map((e) => e.id)).toEqual(["perto", "meio", "longe"]);
  });

  test("próximo sem data vai para o fim da fila, não para o começo", () => {
    const { upcoming } = groupEventsForDashboard([
      ev("sem data", "scheduled", null, "2026-11-20"),
      ev("com data", "scheduled", "2026-12-25"),
    ]);

    expect(upcoming.map((e) => e.id)).toEqual(["com data", "sem data"]);
  });

  test("encerrados vêm do mais recente para o mais antigo", () => {
    const { past } = groupEventsForDashboard([
      ev("antigo", "finished", "2026-09-01"),
      ev("recente", "finished", "2026-11-01"),
    ]);

    expect(past.map((e) => e.id)).toEqual(["recente", "antigo"]);
  });

  test("encerrado sem data cai na data de criação, para não sumir do topo", () => {
    const { past } = groupEventsForDashboard([
      ev("com data", "finished", "2026-09-01", "2026-09-01"),
      ev("sem data", "cancelled", null, "2026-11-30"),
    ]);

    expect(past.map((e) => e.id)).toEqual(["sem data", "com data"]);
  });

  test("devolve três listas vazias sem eventos", () => {
    expect(groupEventsForDashboard([])).toEqual({ live: [], upcoming: [], past: [] });
  });

  test("não perde nenhum evento pelo caminho", () => {
    const todos = [
      ev("a", "in_progress", null), ev("b", "signups_open", "2026-12-01"),
      ev("c", "scheduled", "2026-12-02"), ev("d", "finished", "2026-10-01"),
      ev("e", "cancelled", "2026-10-02"),
    ];
    const { live, upcoming, past } = groupEventsForDashboard(todos);

    expect(live.length + upcoming.length + past.length).toBe(todos.length);
  });
});
