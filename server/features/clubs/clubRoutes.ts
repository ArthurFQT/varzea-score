import { Router } from "express";
import { requireAdmin } from "../auth/authMiddleware.js";
import { uuidParams } from "../../http/paramSchemas.js";
import {
  createClub,
  deleteClub,
  getClubById,
  listClubPlayers,
  listClubs,
  replaceClubPlayers,
  updateClub,
} from "./clubRepository.js";
import { clubPlayersSchema, createClubSchema, updateClubSchema } from "./clubSchemas.js";

export const clubRoutes = Router();

/**
 * Leitura pública: a página de resultados em /resultados não exige login e
 * precisa do escudo e do nome do clube, que são exatamente o que ela existe
 * para mostrar. Escrita segue restrita a admin.
 */
clubRoutes.get("/", async (_request, response, next) => {
  try {
    response.json(await listClubs());
  } catch (error) {
    next(error);
  }
});

clubRoutes.post("/", requireAdmin, async (request, response, next) => {
  try {
    response.status(201).json(await createClub(createClubSchema.parse(request.body)));
  } catch (error) {
    next(error);
  }
});

clubRoutes.get("/:clubId", async (request, response, next) => {
  try {
    const { clubId } = uuidParams("clubId").parse(request.params);
    const club = await getClubById(clubId);
    if (!club) {
      response.status(404).json({ error: "Club not found" });
      return;
    }
    response.json(club);
  } catch (error) {
    next(error);
  }
});

/** Plantel do clube: leitura pública, como o escudo. */
clubRoutes.get("/:clubId/players", async (request, response, next) => {
  try {
    const { clubId } = uuidParams("clubId").parse(request.params);
    response.json(await listClubPlayers(clubId));
  } catch (error) {
    next(error);
  }
});

clubRoutes.put("/:clubId/players", requireAdmin, async (request, response, next) => {
  try {
    const { clubId } = uuidParams("clubId").parse(request.params);
    const { playerKeys } = clubPlayersSchema.parse(request.body);
    if (!(await getClubById(clubId))) {
      response.status(404).json({ error: "Club not found" });
      return;
    }
    response.json(await replaceClubPlayers(clubId, playerKeys));
  } catch (error) {
    next(error);
  }
});

clubRoutes.patch("/:clubId", requireAdmin, async (request, response, next) => {
  try {
    const { clubId } = uuidParams("clubId").parse(request.params);
    const club = await updateClub(clubId, updateClubSchema.parse(request.body));
    if (!club) {
      response.status(404).json({ error: "Club not found" });
      return;
    }
    response.json(club);
  } catch (error) {
    next(error);
  }
});

clubRoutes.delete("/:clubId", requireAdmin, async (request, response, next) => {
  try {
    const { clubId } = uuidParams("clubId").parse(request.params);
    const club = await deleteClub(clubId);
    if (!club) {
      response.status(404).json({ error: "Club not found" });
      return;
    }
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});
