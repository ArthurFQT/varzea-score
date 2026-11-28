import { describe, expect, test } from "vitest";
import { parseWhatsappList } from "./parseWhatsappList";

// Testes de caracterização: travam o comportamento atual do parser antes de
// qualquer reescrita. O formato da lista varia de grupo para grupo, então o
// que está fixado aqui é o contrato, não um exemplo bonito.

describe("parseWhatsappList", () => {
  test("extrai nome, pago e check de uma linha numerada", () => {
    const { players } = parseWhatsappList("1 - Lailson ✅");

    expect(players).toHaveLength(1);
    expect(players[0].name).toBe("Lailson");
    expect(players[0].hasCheck).toBe(true);
    expect(players[0].isPago).toBe(false);
    expect(players[0].include).toBe(true);
  });

  test("marca isPago e remove a palavra PAGO do nome", () => {
    const { players } = parseWhatsappList("1 - Neto PAGO");

    expect(players[0].isPago).toBe(true);
    expect(players[0].name).toBe("Neto");
  });

  test("ignora linha sem numeração", () => {
    const { players } = parseWhatsappList("Lailson ✅\nNeto ✅");

    expect(players).toHaveLength(0);
  });

  test("aceita ponto e parêntese como separador, além do hífen", () => {
    const { players } = parseWhatsappList("1 - Um\n2. Dois\n3) Três");

    expect(players.map((p) => p.name)).toEqual(["Um", "Dois", "Três"]);
  });

  test("manda para goleiros tudo que vem depois do cabeçalho de goleiro", () => {
    const { players, goalkeepers } = parseWhatsappList("1 - Lailson ✅\nGoleiros\n1 - Sidnei ✅");

    expect(players.map((p) => p.name)).toEqual(["Lailson"]);
    expect(goalkeepers.map((p) => p.name)).toEqual(["Sidnei"]);
  });

  test("descarta a lista de espera por completo", () => {
    const { players, goalkeepers } = parseWhatsappList("1 - Dentro ✅\nLista de espera\n1 - Fora ✅");

    expect(players.map((p) => p.name)).toEqual(["Dentro"]);
    expect(goalkeepers).toHaveLength(0);
  });

  test("corta o nome no primeiro marcador de ruído", () => {
    const { players } = parseWhatsappList("1 - Carlos (convidado do Davy) ✅");

    expect(players[0].name).toBe("Carlos");
  });

  test("deixa include falso para quem não tem check nem pago", () => {
    const { players } = parseWhatsappList("1 - Indeciso");

    expect(players[0].include).toBe(false);
  });

  test("não gera entrada quando sobra nome vazio depois da limpeza", () => {
    const { players } = parseWhatsappList("1 - PAGO");

    expect(players).toHaveLength(0);
  });

  test("dá id único para cada entrada", () => {
    const { players } = parseWhatsappList("1 - Um ✅\n2 - Dois ✅\n3 - Três ✅");
    const ids = new Set(players.map((p) => p.id));

    expect(ids.size).toBe(3);
  });
});
