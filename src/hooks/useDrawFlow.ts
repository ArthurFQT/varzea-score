import { useEffect, useMemo, useState } from "react";
import type { AppScreen } from "../components/layout/AppShell";
import type { ParsedEntry, PlayerDatabase, RatedPlayer, SignupRow, SignupWindow, Stars, Step, Team, TeamColorKey } from "../types/player";
import { assignGoalkeepers, balanceOutfieldPlayers } from "../utils/balanceTeams";
import { TEAM_COLOR_KEYS, defaultTeamName } from "../utils/teamColors";
import { loadCurrentDraw, loadDraw, saveDraw as persistDraw, replaceDrawTeams } from "../utils/drawApi";
import { getCurrentDrawForEvent } from "../utils/eventApi";
import type { EventSummary } from "../types/event";
import type { Club } from "../types/club";
import { listClubs } from "../utils/clubApi";
import { loadCurrentMatch } from "../utils/matchApi";
import { normalize } from "../utils/normalize";
import { makeManualEntry, parseWhatsappList } from "../utils/parseWhatsappList";
import * as signupApi from "../utils/signupApi";

type ConfirmFn = (options: { title: string; message: string; confirmLabel?: string }) => Promise<boolean>;
type PromptFn = (options: { title: string; label: string; placeholder?: string }) => Promise<string | null>;

interface UseDrawFlowOptions {
  db: PlayerDatabase;
  rateMany: (entries: { key: string; name: string; stars: Stars }[]) => Promise<void>;
  confirm: ConfirmFn;
  prompt: PromptFn;
  navigateTo: (screen: AppScreen) => void;
}

function recalculateTeam(team: Team): Team {
  return {
    ...team,
    totalStars: team.players.reduce((total, player) => total + (player.stars ?? 1), 0),
  };
}

function nameTeams(teams: Team[]): Team[] {
  return teams.map((team, index) => ({ ...team, name: team.name || defaultTeamName(team.color, index) }));
}

function signupRowToEntry(row: SignupRow): ParsedEntry {
  return {
    id: row.signupId,
    // Convidado não tem conta: o nome digitado pelo admin é o que sobra.
    name: row.linkedPlayerName || row.userName || row.guestName || "Sem nome",
    isPago: false,
    hasCheck: true,
    include: true,
    raw: "",
    signupId: row.signupId,
    linkedPlayerKey: row.linkedPlayerKey,
  };
}

/** Troca as entradas vindas de signup por uma lista nova, preservando o que veio do paste/manual. */
function mergeSignupEntries(current: ParsedEntry[], signupEntries: ParsedEntry[]): ParsedEntry[] {
  return [...current.filter((entry) => !entry.signupId), ...signupEntries];
}

/** Evita duplicar quem já está na lista (por nome normalizado) ao colar um texto novo por cima. */
function appendWithoutDuplicates(current: ParsedEntry[], incoming: ParsedEntry[]): ParsedEntry[] {
  const existingNames = new Set(current.map((entry) => normalize(entry.name)));
  const newOnes = incoming.filter((entry) => !existingNames.has(normalize(entry.name)));
  return [...current, ...newOnes];
}

export function useDrawFlow({ db, rateMany, confirm, prompt, navigateTo }: UseDrawFlowOptions) {
  const [step, setStep] = useState<Step>("paste");
  const [rawText, setRawText] = useState("");
  const [players, setPlayers] = useState<ParsedEntry[]>([]);
  const [goalkeepers, setGoalkeepers] = useState<ParsedEntry[]>([]);
  const [pendingStars, setPendingStars] = useState<Record<string, Stars>>({});
  const [playersPerTeam, setPlayersPerTeam] = useState(5);
  const [useGoalkeepers, setUseGoalkeepers] = useState(true);
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [drawEventId, setDrawEventId] = useState<string | null>(null);
  const [activeEvent, setActiveEvent] = useState<EventSummary | null>(null);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [goalkeeperLeftover, setGoalkeeperLeftover] = useState<RatedPlayer[]>([]);
  const [saveStatus, setSaveStatus] = useState("");
  const [drawLoadStatus, setDrawLoadStatus] = useState("Buscando ultimo sorteio salvo...");
  const [signupWindow, setSignupWindow] = useState<SignupWindow | null>(null);
  const [signupStatus, setSignupStatus] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSavedDraw() {
      try {
        const saved = await loadCurrentDraw();
        if (!active) return;
        if (saved) {
          setTeams(saved.teams);
          setDrawEventId(saved.drawEventId);
          setPlayersPerTeam(saved.playersPerTeam || 5);
          setUseGoalkeepers(Boolean(saved.useGoalkeepers));
          setStep("teams");
          setDrawLoadStatus("Sorteio salvo carregado do Neon.");

          // A tela inicial agora é a agenda, então carregar um sorteio não
          // arranca mais o admin de onde ele está. A única exceção é partida
          // rolando: aí a urgência justifica a interrupção.
          const currentMatch = await loadCurrentMatch(saved.drawEventId);
          if (!active) return;
          if (currentMatch?.status === "running") {
            navigateTo("match");
            setDrawLoadStatus("Partida em andamento carregada do Neon.");
          }
        } else {
          setDrawLoadStatus("Nenhum sorteio salvo.");
        }
      } catch (error) {
        console.error("Nao foi possivel carregar o sorteio salvo", error);
        if (active) setDrawLoadStatus("Nao foi possivel carregar o sorteio salvo.");
      }
    }

    void loadSavedDraw();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Carrega a lista do evento selecionado. Sem evento escolhido, cai na lista
   * aberta — o comportamento de antes da agenda, que ainda serve para quem
   * entra direto em Preparar.
   */
  useEffect(() => {
    let active = true;
    listClubs()
      .then((list) => active && setClubs(list))
      .catch(() => active && setClubs([]));
    return () => {
      active = false;
    };
  }, []);

  async function refreshSignups(eventId?: string | null) {
    try {
      const target = eventId ?? activeEvent?.id ?? null;
      const window = target ? await signupApi.getWindowForEvent(target) : await signupApi.getOpenWindow();
      setSignupWindow(window);

      if (!window) {
        // Sem alvo explícito, "não achei lista aberta" não quer dizer "ninguém
        // confirmou": pode ser que a lista acabou de fechar. Limpar aí apagava
        // os inscritos já carregados e travava o avanço em zero.
        if (target) {
          setPlayers((prev) => mergeSignupEntries(prev, []));
          setGoalkeepers((prev) => mergeSignupEntries(prev, []));
        }
        return;
      }

      const rows = await signupApi.listSignups(window.id);
      const confirmedRows = rows.filter((row) => row.status === "confirmed");
      const entries = confirmedRows.map(signupRowToEntry);
      const goalkeeperRowIds = new Set(confirmedRows.filter((row) => row.wantsGoalkeeper).map((row) => row.signupId));

      setPlayers((prev) => mergeSignupEntries(prev, entries.filter((entry) => !goalkeeperRowIds.has(entry.signupId!))));
      setGoalkeepers((prev) => mergeSignupEntries(prev, entries.filter((entry) => goalkeeperRowIds.has(entry.signupId!))));
    } catch (error) {
      console.error("Nao foi possivel carregar as auto-confirmacoes", error);
      setSignupStatus("Nao foi possivel carregar as auto-confirmacoes.");
    }
  }

  useEffect(() => {
    void refreshSignups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleOpenSignupWindow(input: signupApi.OpenWindowInput) {
    try {
      await signupApi.openWindow(input);
      await refreshSignups();
      setSignupStatus("Lista aberta para auto-confirmacao.");
    } catch (error) {
      console.error("Nao foi possivel abrir a lista", error);
      setSignupStatus(error instanceof Error ? error.message : "Nao foi possivel abrir a lista.");
    }
  }

  async function handleUpdateSignupWindow(input: Partial<signupApi.OpenWindowInput>) {
    if (!signupWindow) return;
    try {
      const updated = await signupApi.updateWindowDetails(signupWindow.id, input);
      setSignupWindow(updated);
      setSignupStatus("Detalhes da lista atualizados.");
    } catch (error) {
      console.error("Nao foi possivel atualizar a lista", error);
      setSignupStatus(error instanceof Error ? error.message : "Nao foi possivel atualizar a lista.");
    }
  }

  async function handleUpdateSignupWindowLimits(lineLimit: number | null, goalkeeperLimit: number | null) {
    if (!signupWindow) return;
    try {
      const updated = await signupApi.updateWindowLimits(signupWindow.id, lineLimit, goalkeeperLimit);
      setSignupWindow(updated);
      setSignupStatus("Vagas atualizadas.");
      await refreshSignups();
    } catch (error) {
      console.error("Nao foi possivel atualizar as vagas", error);
      setSignupStatus(error instanceof Error ? error.message : "Nao foi possivel atualizar as vagas.");
    }
  }

  async function handleCloseSignupWindow() {
    try {
      if (!signupWindow) return;
      await signupApi.closeWindow(signupWindow.id);
      // Zerar o signupWindow aqui apagava da tela a lista de participantes e o
      // campo de lançar nome na mão, que é justo o que o admin usa depois de
      // fechar: quem chegou atrasado. O evento continua existindo, só mudou de
      // estado — então recarrega, não some.
      await refreshSignups(signupWindow.id);
      setSignupStatus("Lista fechada.");
    } catch (error) {
      console.error("Nao foi possivel fechar a lista", error);
      setSignupStatus(error instanceof Error ? error.message : "Nao foi possivel fechar a lista.");
    }
  }

  async function handleLinkSignupToPlayer(signupId: string, playerKey: string | null) {
    const applyLink = (list: ParsedEntry[]) =>
      list.map((entry) =>
        entry.signupId === signupId
          ? { ...entry, linkedPlayerKey: playerKey, name: playerKey ? db[playerKey]?.name || entry.name : entry.name }
          : entry
      );

    try {
      await signupApi.linkSignupToPlayer(signupId, playerKey);
      setPlayers(applyLink);
      setGoalkeepers(applyLink);
    } catch (error) {
      console.error("Nao foi possivel vincular o jogador", error);
      setSignupStatus(error instanceof Error ? error.message : "Nao foi possivel vincular o jogador.");
    }
  }

  function toRatedPlayer(entry: ParsedEntry): RatedPlayer {
    const key = normalize(entry.name);
    const record = db[key];
    const stars = pendingStars[key] ?? record?.stars ?? null;
    return { ...entry, key, stars };
  }

  const includedPlayers = useMemo(() => players.filter((p) => p.include), [players]);
  const includedGoalkeepers = useMemo(() => goalkeepers.filter((g) => g.include), [goalkeepers]);

  const ratedOutfield = useMemo(
    () => includedPlayers.map(toRatedPlayer),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [includedPlayers, db, pendingStars]
  );
  const ratedGoalkeepers = useMemo(
    () => includedGoalkeepers.map(toRatedPlayer),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [includedGoalkeepers, db, pendingStars]
  );

  const roster = useMemo(
    () => [...ratedOutfield, ...(useGoalkeepers ? ratedGoalkeepers : [])],
    [ratedOutfield, ratedGoalkeepers, useGoalkeepers]
  );

  function flashStatus(message: string, timeout = 2500) {
    setSaveStatus(message);
    window.setTimeout(() => setSaveStatus(""), timeout);
  }

  /**
   * Entra num evento: carrega o sorteio dele, se houver, e deixa o fluxo
   * pronto para criar o primeiro, se não houver. É isto que substituiu a
   * janela de 48 horas — o recorte é o evento escolhido, não o relógio.
   */
  async function openEvent(event: EventSummary) {
    setActiveEvent(event);
    setDrawLoadStatus(`Evento: ${event.title}`);
    void refreshSignups(event.id);
    try {
      const { drawEventId: currentDrawId } = await getCurrentDrawForEvent(event.id);
      if (!currentDrawId) {
        setTeams(null);
        setDrawEventId(null);
        setStep("paste");
        // Mesmo motivo do navigateTo lá embaixo: sem sorteio ainda, clicar no
        // evento na agenda não saía do lugar — a tela certa é a de preparar.
        navigateTo("prepare");
        setDrawLoadStatus(`${event.title}: ainda sem sorteio. Monte os times.`);
        return;
      }

      const saved = await loadDraw(currentDrawId);
      if (!saved) return;
      setTeams(saved.teams);
      setDrawEventId(saved.drawEventId);
      setPlayersPerTeam(saved.playersPerTeam || 5);
      setUseGoalkeepers(Boolean(saved.useGoalkeepers));
      setStep("teams");
      // Marcar o passo não basta: a tela "preparar" só desenha colar, conferir
      // e notas. Sem navegar, o indicador acendia o passo 4 e o corpo ficava
      // vazio — que era o sintoma de entrar num evento com sorteio pronto.
      navigateTo("teams");
      setDrawLoadStatus(`${event.title}: sorteio carregado.`);
    } catch (error) {
      console.error("Nao foi possivel abrir o evento", error);
      setDrawLoadStatus("Nao foi possivel abrir o evento.");
    }
  }

  function openPrepareScreen() {
    if (step === "teams") {
      setStep(players.length > 0 || goalkeepers.length > 0 ? "ratings" : "paste");
    }
    // Busca quem confirmou pelo link. Sem isto a tela abre sem os inscritos,
    // o contador fica zerado e o admin não tem como avançar nem saber quem é.
    void refreshSignups();
    navigateTo("prepare");
  }

  function handleParse() {
    const { players: parsedPlayers, goalkeepers: parsedGoalkeepers } = parseWhatsappList(rawText);
    setPlayers((prev) => appendWithoutDuplicates(prev, parsedPlayers));
    setGoalkeepers((prev) => appendWithoutDuplicates(prev, parsedGoalkeepers));
    setRawText("");
    setStep("review");
  }

  async function handleConfirmRatings() {
    const unrated = roster.filter((p) => p.stars === null);
    const entries = unrated
      .filter((p) => pendingStars[p.key])
      .map((p) => ({ key: p.key, name: p.name, stars: pendingStars[p.key] }));

    try {
      await rateMany(entries);
      flashStatus("Notas salvas no banco.");
      setStep("teams");
      navigateTo("teams");
    } catch (error) {
      console.error("Nao foi possivel salvar as notas", error);
      flashStatus("Nao foi possivel salvar as notas.", 3500);
    }
  }

  async function handleGenerateTeams() {
    if (
      teams &&
      !(await confirm({
        title: "Sortear de novo",
        message: "Isso vai substituir os times atuais do dia. As partidas ja salvas continuam no historico.",
        confirmLabel: "Sortear",
      }))
    ) {
      return;
    }

    const outfield: RatedPlayer[] = ratedOutfield.map((p) => ({ ...p, stars: p.stars ?? 1 }));
    const outfieldTeams = balanceOutfieldPlayers(outfield, playersPerTeam);
    let nextTeams = outfieldTeams;

    if (useGoalkeepers && ratedGoalkeepers.length > 0) {
      const gks: RatedPlayer[] = ratedGoalkeepers.map((p) => ({ ...p, stars: p.stars ?? 1 }));
      const assigned = assignGoalkeepers(outfieldTeams, gks);
      nextTeams = assigned.teams;
      setGoalkeeperLeftover(assigned.leftover);
    } else {
      setGoalkeeperLeftover([]);
    }

    nextTeams = nameTeams(nextTeams.map(recalculateTeam));
    setTeams(nextTeams);
    setDrawEventId(null);
    flashStatus("Salvando sorteio no Neon...");

    try {
      const saved = await persistDraw({
        // Dentro de um evento, o sorteio herda o nome dele; fora, cai na data.
        title: activeEvent?.title ?? `Pelada ${new Date().toLocaleDateString("pt-BR")}`,
        eventId: activeEvent?.id ?? null,
        playersPerTeam,
        useGoalkeepers,
        teams: nextTeams,
      });
      setTeams(saved.teams);
      setDrawEventId(saved.drawEventId);
      setDrawLoadStatus("Sorteio salvo no Neon.");
      flashStatus("Sorteio e times salvos no Neon.");
    } catch (error) {
      console.error("Nao foi possivel salvar o sorteio", error);
      flashStatus("Times sorteados, mas nao salvos no banco.", 4000);
    }
  }

  function handleMovePlayer(fromTeamIndex: number, playerId: string, toTeamIndex: number) {
    if (!teams || fromTeamIndex === toTeamIndex) return;

    setTeams((current) => {
      if (!current) return current;
      const next = current.map((team) => ({ ...team, players: [...team.players] }));
      const playerIndex = next[fromTeamIndex].players.findIndex((player) => player.id === playerId);
      if (playerIndex < 0) return current;

      const [player] = next[fromTeamIndex].players.splice(playerIndex, 1);
      next[toTeamIndex].players.push(player);
      if (next[fromTeamIndex].captainPlayerKey === player.key) {
        next[fromTeamIndex].captainPlayerKey = null;
      }

      return next.map(recalculateTeam);
    });
    flashStatus("Edicao local feita. Salve para gravar no Neon.", 3500);
  }

  function handleTeamNameChange(teamIndex: number, name: string) {
    setTeams((current) => current?.map((team, index) => (index === teamIndex ? { ...team, name } : team)) || current);
  }

  function handleCaptainChange(teamIndex: number, captainPlayerKey: string | null) {
    setTeams(
      (current) => current?.map((team, index) => (index === teamIndex ? { ...team, captainPlayerKey } : team)) || current
    );
  }

  /** Troca o clube que um time representa; persiste junto com as demais edições. */
  function handleTeamClubChange(teamIndex: number, clubId: string | null) {
    setTeams((current) =>
      current?.map((team, index) => (index === teamIndex ? { ...team, clubId } : team)) ?? current
    );
  }

  function handleTeamColorChange(teamIndex: number, color: TeamColorKey) {
    setTeams((current) => current?.map((team, index) => (index === teamIndex ? { ...team, color } : team)) || current);
  }

  async function handleSaveTeamEdits() {
    if (!drawEventId || !teams) {
      flashStatus("Sorteie e salve os times antes de gravar edicoes.", 3500);
      return;
    }

    try {
      const saved = await replaceDrawTeams(
        drawEventId,
        teams.map((team, index) => ({
          ...recalculateTeam(team),
          name: team.name?.trim() || defaultTeamName(team.color, index),
        }))
      );
      setTeams(saved.teams);
      flashStatus("Edicoes salvas no Neon.");
    } catch (error) {
      console.error("Nao foi possivel salvar edicoes dos times", error);
      flashStatus(error instanceof Error ? error.message : "Nao foi possivel salvar as edicoes.", 4000);
    }
  }

  async function handleAddPlayerToTeam(teamIndex: number, name: string, stars: Stars) {
    if (!drawEventId || !teams?.[teamIndex]) {
      flashStatus("Sorteie e salve os times antes de adicionar jogador.", 3500);
      return;
    }

    const key = normalize(name);
    const alreadyInTeam = teams.some(
      (team) => team.players.some((player) => player.key === key) || team.goalkeeper?.key === key
    );

    if (alreadyInTeam) {
      flashStatus("Esse jogador ja esta em um time.", 3000);
      return;
    }

    const playerName = db[key]?.name || name.trim();
    const player: RatedPlayer = {
      id: key,
      key,
      name: playerName,
      stars,
      isPago: true,
      hasCheck: true,
      include: true,
      raw: playerName,
    };

    const nextTeams = teams.map((team, index) =>
      index === teamIndex ? recalculateTeam({ ...team, players: [...team.players, player] }) : team
    );

    setTeams(nextTeams);
    flashStatus("Adicionando jogador e salvando no Neon...");

    try {
      await rateMany([{ key, name: playerName, stars }]);
      const saved = await replaceDrawTeams(drawEventId, nextTeams.map(recalculateTeam));
      setTeams(saved.teams);
      flashStatus(`${playerName} adicionado e salvo.`);
    } catch (error) {
      console.error("Nao foi possivel adicionar jogador ao time", error);
      setTeams(teams);
      flashStatus("Nao foi possivel salvar o novo jogador.", 4000);
    }
  }

  async function handleAddTeam(name: string) {
    if (!drawEventId || !teams) {
      flashStatus("Sorteie e salve os times antes de criar outro time.", 3500);
      return;
    }

    const nextColor = TEAM_COLOR_KEYS[teams.length % TEAM_COLOR_KEYS.length];
    const nextTeam: Team = {
      name: name.trim() || defaultTeamName(nextColor, teams.length),
      players: [],
      totalStars: 0,
      goalkeeper: null,
      color: nextColor,
    };
    const nextTeams = [...teams, nextTeam];

    setTeams(nextTeams);
    flashStatus("Criando time e salvando no Neon...");

    try {
      const saved = await replaceDrawTeams(drawEventId, nextTeams.map(recalculateTeam));
      setTeams(saved.teams);
      flashStatus(`${nextTeam.name} criado e salvo.`);
    } catch (error) {
      console.error("Nao foi possivel criar novo time", error);
      setTeams(teams);
      flashStatus("Nao foi possivel salvar o novo time.", 4000);
    }
  }

  async function addManualPlayer() {
    const name = await prompt({
      title: "Adicionar jogador",
      label: "Nome do jogador",
      placeholder: "Ex: Lucas",
    });
    if (!name?.trim()) return;
    setPlayers((prev) => [...prev, makeManualEntry(name)]);
  }

  async function addManualGoalkeeper() {
    const name = await prompt({
      title: "Adicionar goleiro",
      label: "Nome do goleiro",
      placeholder: "Ex: Rafael",
    });
    if (!name?.trim()) return;
    setGoalkeepers((prev) => [...prev, makeManualEntry(name)]);
  }

  return {
    step,
    setStep,
    rawText,
    setRawText,
    players,
    setPlayers,
    goalkeepers,
    setGoalkeepers,
    pendingStars,
    setPendingStars,
    playersPerTeam,
    setPlayersPerTeam,
    useGoalkeepers,
    setUseGoalkeepers,
    teams,
    drawEventId,
    goalkeeperLeftover,
    saveStatus,
    drawLoadStatus,
    signupWindow,
    signupStatus,
    ratedOutfield,
    ratedGoalkeepers,
    roster,
    activeEvent,
    openEvent,
    openPrepareScreen,
    handleParse,
    handleOpenSignupWindow,
    handleUpdateSignupWindow,
    handleUpdateSignupWindowLimits,
    handleCloseSignupWindow,
    handleLinkSignupToPlayer,
    refreshSignups,
    handleConfirmRatings,
    handleGenerateTeams,
    handleMovePlayer,
    handleTeamNameChange,
    handleCaptainChange,
    handleTeamColorChange,
    clubs,
    handleTeamClubChange,
    handleSaveTeamEdits,
    handleAddPlayerToTeam,
    handleAddTeam,
    addManualPlayer,
    addManualGoalkeeper,
  };
}
