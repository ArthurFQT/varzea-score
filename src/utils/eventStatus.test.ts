import { describe, expect, test } from "vitest";
import { canAdminAddParticipant } from "./eventStatus";

describe("canAdminAddParticipant", () => {
  test("a tela ainda oferece o campo de lançar nome depois que a lista fecha", () => {
    expect(canAdminAddParticipant("scheduled")).toBe(true);
    expect(canAdminAddParticipant("signups_open")).toBe(true);
    expect(canAdminAddParticipant("in_progress")).toBe(true);
  });

  test("evento encerrado não oferece", () => {
    expect(canAdminAddParticipant("finished")).toBe(false);
    expect(canAdminAddParticipant("cancelled")).toBe(false);
  });
});
