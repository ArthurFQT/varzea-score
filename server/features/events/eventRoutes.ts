import { Router } from "express";
import { requireAdmin, requireAuth } from "../auth/authMiddleware.js";
import { uuidParams } from "../../http/paramSchemas.js";
import { nextStatuses } from "./eventLifecycle.pure.js";
import { getWindowCounts } from "../signups/signupRepository.js";
import {
  createEvent,
  getActiveEvent,
  getCurrentDrawIdForEvent,
  getEventById,
  listEvents,
  updateEvent,
  updateEventStatus,
} from "./eventRepository.js";
import { createEventSchema, listEventsQuerySchema, updateEventSchema, updateEventStatusSchema } from "./eventSchemas.js";

export const eventRoutes = Router();

/** Qualquer logado enxerga a agenda; só admin mexe nela. */
eventRoutes.get("/", requireAuth, async (request, response, next) => {
  try {
    const { status } = listEventsQuerySchema.parse(request.query);
    response.json(await listEvents({ status }));
  } catch (error) {
    next(error);
  }
});

eventRoutes.get("/active", requireAuth, async (_request, response, next) => {
  try {
    response.json(await getActiveEvent());
  } catch (error) {
    next(error);
  }
});

eventRoutes.post("/", requireAdmin, async (request, response, next) => {
  try {
    const input = createEventSchema.parse(request.body);
    response.status(201).json(await createEvent(input, request.user!.id));
  } catch (error) {
    next(error);
  }
});

/**
 * Leitura pública: o link do evento é um convite, e quem recebe precisa ver
 * do que se trata antes de ter conta. Traz as contagens de vaga, mas nunca a
 * lista de nomes — essa segue em /signups, restrita a admin.
 */
eventRoutes.get("/:eventId", async (request, response, next) => {
  try {
    const { eventId } = uuidParams("eventId").parse(request.params);
    const event = await getEventById(eventId);
    if (!event) {
      response.status(404).json({ error: "Event not found" });
      return;
    }
    response.json({
      ...event,
      nextStatuses: nextStatuses(event.status),
      ...(await getWindowCounts(eventId)),
    });
  } catch (error) {
    next(error);
  }
});

eventRoutes.patch("/:eventId", requireAdmin, async (request, response, next) => {
  try {
    const { eventId } = uuidParams("eventId").parse(request.params);
    const patch = updateEventSchema.parse(request.body);
    const event = await updateEvent(eventId, patch);
    if (!event) {
      response.status(404).json({ error: "Event not found" });
      return;
    }
    response.json(event);
  } catch (error) {
    next(error);
  }
});

eventRoutes.patch("/:eventId/status", requireAdmin, async (request, response, next) => {
  try {
    const { eventId } = uuidParams("eventId").parse(request.params);
    const { status } = updateEventStatusSchema.parse(request.body);
    const event = await updateEventStatus(eventId, status);
    if (!event) {
      response.status(404).json({ error: "Event not found" });
      return;
    }
    response.json(event);
  } catch (error) {
    next(error);
  }
});

/** O sorteio corrente do evento, substituindo a janela de 48 horas. */
eventRoutes.get("/:eventId/draws/current", requireAuth, async (request, response, next) => {
  try {
    const { eventId } = uuidParams("eventId").parse(request.params);
    response.json({ drawEventId: await getCurrentDrawIdForEvent(eventId) });
  } catch (error) {
    next(error);
  }
});
