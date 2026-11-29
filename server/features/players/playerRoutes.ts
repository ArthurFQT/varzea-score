import { Router } from "express";
import { getPlayerHistory, listPlayerAggregates } from "./playerHistoryRepository.js";
import { bulkPlayersSchema, importPlayersSchema, playerSchema, updatePositionSchema, updateStarsSchema } from "./playerSchemas.js";
import { listPlayers, removePlayer, updatePlayerPosition, updatePlayerStars, upsertPlayers } from "./playerRepository.js";

export const playerRoutes = Router();

/** Elenco com desempenho acumulado: alimenta a tela de banco de jogadores. */
playerRoutes.get("/stats", async (_request, response, next) => {
  try {
    response.json(await listPlayerAggregates());
  } catch (error) {
    next(error);
  }
});

/** Histórico de um jogador qualquer; o jogador logado vê o próprio em /auth/me/history. */
playerRoutes.get("/:key/history", async (request, response, next) => {
  try {
    response.json(await getPlayerHistory(request.params.key));
  } catch (error) {
    next(error);
  }
});

playerRoutes.get("/", async (_request, response, next) => {
  try {
    response.json(await listPlayers());
  } catch (error) {
    next(error);
  }
});

playerRoutes.put("/:key", async (request, response, next) => {
  try {
    const player = playerSchema.parse({ ...request.body, key: request.params.key });
    await upsertPlayers([player]);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

playerRoutes.post("/bulk", async (request, response, next) => {
  try {
    const { players } = bulkPlayersSchema.parse(request.body);
    await upsertPlayers(players);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

playerRoutes.patch("/:key", async (request, response, next) => {
  try {
    const { stars } = updateStarsSchema.parse(request.body);
    const updated = await updatePlayerStars(request.params.key, stars);

    if (!updated) {
      response.status(404).json({ error: "Player not found" });
      return;
    }

    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

playerRoutes.patch("/:key/position", async (request, response, next) => {
  try {
    const { preferredPosition } = updatePositionSchema.parse(request.body);
    const updated = await updatePlayerPosition(request.params.key, preferredPosition);

    if (!updated) {
      response.status(404).json({ error: "Player not found" });
      return;
    }

    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

playerRoutes.delete("/:key", async (request, response, next) => {
  try {
    const removed = await removePlayer(request.params.key);
    if (!removed) {
      response.status(404).json({ error: "Player not found" });
      return;
    }
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

playerRoutes.post("/import", async (request, response, next) => {
  try {
    const { database } = importPlayersSchema.parse(request.body);
    const players = Object.entries(database).map(([key, record]) => ({ key, ...record }));
    await upsertPlayers(players);
    response.json(await listPlayers());
  } catch (error) {
    next(error);
  }
});
