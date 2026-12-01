import { Router } from "express";
import { requireAdmin, requireAuth } from "../auth/authMiddleware.js";
import { uuidParams } from "../../http/paramSchemas.js";
import {
  closeSignupWindow,
  getMySignup,
  addGuestSignup,
  getOpenSignupWindow,
  removeSignup,
  getSignupWindowById,
  getWindowCounts,
  linkSignupToPlayer,
  listSignupsForWindow,
  openSignupWindow,
  updateSignupWindowDetails,
  updateSignupWindowLimits,
  upsertSignup,
  withdrawSignup,
} from "./signupRepository.js";
import { confirmSchema, guestSignupSchema, linkPlayerSchema, openWindowSchema, updateLimitsSchema, updateWindowDetailsSchema } from "./signupSchemas.js";

export const signupRoutes = Router();

signupRoutes.post("/window", requireAdmin, async (request, response, next) => {
  try {
    const { title, lineLimit, goalkeeperLimit, eventType, scheduledAt, formatNotes } = openWindowSchema.parse(request.body);
    response
      .status(201)
      .json(await openSignupWindow(title, request.user!.id, { lineLimit, goalkeeperLimit, eventType, scheduledAt, formatNotes }));
  } catch (error) {
    next(error);
  }
});

signupRoutes.patch("/window/:windowId/limits", requireAdmin, async (request, response, next) => {
  try {
    const { windowId } = uuidParams("windowId").parse(request.params);
    const { lineLimit, goalkeeperLimit } = updateLimitsSchema.parse(request.body);
    const window = await updateSignupWindowLimits(windowId, lineLimit, goalkeeperLimit);
    if (!window) {
      response.status(404).json({ error: "Signup window not found" });
      return;
    }
    // Com a linha crua a tela perde as contagens de vaga e passa a mostrar
    // "Linha: /20" até alguém recarregar.
    response.json(await toWindowPayload(window));
  } catch (error) {
    next(error);
  }
});

signupRoutes.patch("/window/:windowId", requireAdmin, async (request, response, next) => {
  try {
    const { windowId } = uuidParams("windowId").parse(request.params);
    const details = updateWindowDetailsSchema.parse(request.body);
    const window = await updateSignupWindowDetails(windowId, details);
    if (!window) {
      response.status(404).json({ error: "Signup window not found" });
      return;
    }
    response.json(await toWindowPayload(window));
  } catch (error) {
    next(error);
  }
});

/**
 * Encerra a inscrição de um evento específico.
 *
 * Recebia nada e resolvia pela "lista aberta mais recente" do sistema, o que
 * com agenda fecha o evento errado: o admin olhando o evento A fechava o B.
 */
signupRoutes.post("/window/:windowId/close", requireAdmin, async (request, response, next) => {
  try {
    const { windowId } = uuidParams("windowId").parse(request.params);
    const window = await closeSignupWindow(windowId);
    if (!window) {
      response.status(404).json({ error: "Signup window not found" });
      return;
    }
    response.json(await toWindowPayload(window));
  } catch (error) {
    next(error);
  }
});

/**
 * Monta o recorte que a tela consome: limites do evento mais a contagem de vagas.
 *
 * O parâmetro é estrutural, e não a linha inteira do Drizzle, porque as
 * origens são duas: a consulta do evento e o retorno de `updateEventStatus`.
 */
type WindowSource = Pick<
  NonNullable<Awaited<ReturnType<typeof getOpenSignupWindow>>>,
  "id" | "title" | "status" | "lineLimit" | "goalkeeperLimit" | "eventType" | "scheduledAt" | "formatNotes"
>;

async function toWindowPayload(window: WindowSource | null) {
  if (!window) return null;
  return {
    id: window.id,
    title: window.title,
    status: window.status,
    lineLimit: window.lineLimit,
    goalkeeperLimit: window.goalkeeperLimit,
    eventType: window.eventType,
    scheduledAt: window.scheduledAt,
    formatNotes: window.formatNotes,
    ...(await getWindowCounts(window.id)),
  };
}

signupRoutes.get("/window", requireAuth, async (_request, response, next) => {
  try {
    response.json(await toWindowPayload(await getOpenSignupWindow()));
  } catch (error) {
    next(error);
  }
});

/** A lista de um evento específico, esteja aberta ou não. */
signupRoutes.get("/window/:windowId", requireAuth, async (request, response, next) => {
  try {
    const { windowId } = uuidParams("windowId").parse(request.params);
    response.json(await toWindowPayload(await getSignupWindowById(windowId)));
  } catch (error) {
    next(error);
  }
});

signupRoutes.get("/window/:windowId/signups", requireAdmin, async (request, response, next) => {
  try {
    const { windowId } = uuidParams("windowId").parse(request.params);
    response.json(await listSignupsForWindow(windowId));
  } catch (error) {
    next(error);
  }
});

signupRoutes.post("/window/:windowId/confirm", requireAuth, async (request, response, next) => {
  try {
    const { windowId } = uuidParams("windowId").parse(request.params);
    const { wantsGoalkeeper } = confirmSchema.parse(request.body ?? {});
    response.json(await upsertSignup(windowId, request.user!.id, wantsGoalkeeper));
  } catch (error) {
    next(error);
  }
});

signupRoutes.post("/window/:windowId/withdraw", requireAuth, async (request, response, next) => {
  try {
    const { windowId } = uuidParams("windowId").parse(request.params);
    response.json(await withdrawSignup(windowId, request.user!.id));
  } catch (error) {
    next(error);
  }
});

signupRoutes.get("/window/:windowId/me", requireAuth, async (request, response, next) => {
  try {
    const { windowId } = uuidParams("windowId").parse(request.params);
    response.json(await getMySignup(windowId, request.user!.id));
  } catch (error) {
    next(error);
  }
});

/** Admin adiciona alguém na mão, de quem confirmou pelo WhatsApp. */
signupRoutes.post("/window/:windowId/guests", requireAdmin, async (request, response, next) => {
  try {
    const { windowId } = uuidParams("windowId").parse(request.params);
    const { name, wantsGoalkeeper } = guestSignupSchema.parse(request.body);
    response.status(201).json(await addGuestSignup(windowId, name, wantsGoalkeeper));
  } catch (error) {
    next(error);
  }
});

/** Remove uma inscrição qualquer, inclusive a de convidado. */
signupRoutes.delete("/signups/:signupId", requireAdmin, async (request, response, next) => {
  try {
    const { signupId } = uuidParams("signupId").parse(request.params);
    await removeSignup(signupId);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

signupRoutes.patch("/signups/:signupId/link", requireAdmin, async (request, response, next) => {
  try {
    const { signupId } = uuidParams("signupId").parse(request.params);
    const { playerKey } = linkPlayerSchema.parse(request.body);
    response.json(await linkSignupToPlayer(signupId, playerKey));
  } catch (error) {
    next(error);
  }
});
