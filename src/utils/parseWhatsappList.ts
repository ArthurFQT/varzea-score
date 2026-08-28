import type { ParsedEntry } from "../types/player";

export interface ParseResult {
  players: ParsedEntry[];
  goalkeepers: ParsedEntry[];
}

let counter = 0;
function nextId(): string {
  counter += 1;
  return `p${Date.now().toString(36)}${counter}`;
}

/**
 * Um nome de jogador vem cercado de ruído: emojis, "*PAGO*", "(convidado
 * de fulano)", marcações de posição etc. Cortamos no primeiro desses
 * marcadores e devolvemos só o que sobrar antes dele.
 */
function cleanName(content: string): string {
  let name = content.split(/[✅✔*(]/)[0];
  name = name.replace(/pago/gi, "");
  name = name.replace(/\s+/g, " ").trim();
  name = name.replace(/^[-–—\s]+|[-–—\s]+$/g, "");
  return name;
}

/**
 * Extrai jogadores de linha e goleiros de uma lista de confirmados
 * colada do WhatsApp. Cada linha numerada ("1 - Nome ...") vira uma
 * entrada; a seção muda para "goleiros" ao encontrar um cabeçalho com
 * essa palavra, e a lista de espera é ignorada.
 *
 * O parser é propositalmente tolerante: o formato varia de grupo para
 * grupo e semana para semana, então o resultado é sempre editável na
 * etapa seguinte em vez de confiar 100% na extração automática.
 */
export function parseWhatsappList(text: string): ParseResult {
  const lines = text.split("\n");
  const players: ParsedEntry[] = [];
  const goalkeepers: ParsedEntry[] = [];
  let section: "main" | "waiting" | "goalkeepers" = "main";

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const lower = line.toLowerCase();

    if (lower.includes("lista de espera")) {
      section = "waiting";
      continue;
    }
    if (lower.includes("goleiro")) {
      section = "goalkeepers";
      continue;
    }
    if (lower.includes("lista fecha")) {
      continue;
    }

    const match = line.match(/^\d+\s*[-.)]\s*(.+)$/);
    if (!match) continue;

    const content = match[1];
    const isPago = /pago/i.test(content);
    const hasCheck = /✅|✔️|✔/.test(content);
    const name = cleanName(content);
    if (!name) continue;

    const entry: ParsedEntry = {
      id: nextId(),
      name,
      isPago,
      hasCheck,
      include: isPago || hasCheck,
      raw: line,
    };

    if (section === "goalkeepers") goalkeepers.push(entry);
    else if (section === "main") players.push(entry);
    // a lista de espera é ignorada de propósito
  }

  return { players, goalkeepers };
}

export function makeManualEntry(name: string): ParsedEntry {
  return {
    id: nextId(),
    name: name.trim(),
    isPago: true,
    hasCheck: true,
    include: true,
    raw: "",
  };
}
