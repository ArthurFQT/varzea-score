import { Router } from "express";
import { requireAdmin, requireAuth } from "../auth/authMiddleware.js";
import { uuidParams } from "../../http/paramSchemas.js";
import {
  closeSignupWindow,
  getMySignup,
  getOpenSignupWindow,
  getWindowCounts,
  linkSignupToPlayer,
  listSignupsForWindow,
  openSignupWindow,
  updateSignupWindowDetails,
  updateSignupWindowLimits,
  upsertSignup,
  withdrawSignup,
} from "./signupRepository.js";
import {
  confirmSchema,
  linkPlayerSchema,
  openWindowSchema,
  updateLimitsSchema,
  updateWindowDetailsSchema,
} from "./signupSchemas.js";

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
    response.json(window);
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
    response.json(window);
  } catch (error) {
    next(error);
  }
});

signupRoutes.post("/window/close", requireAdmin, async (_request, response, next) => {
  try {
    const current = await getOpenSignupWindow();
    if (!current) {
      response.status(404).json({ error: "No open signup window" });
      return;
    }

    response.json(await closeSignupWindow(current.id));
  } catch (error) {
    next(error);
  }
});

signupRoutes.get("/window", requireAuth, async (_request, response, next) => {
  try {
    const window = await getOpenSignupWindow();
    if (!window) {
      response.json(null);
      return;
    }

    const counts = await getWindowCounts(window.id);
    response.json({
      id: window.id,
      title: window.title,
      lineLimit: window.lineLimit,
      goalkeeperLimit: window.goalkeeperLimit,
      eventType: window.eventType,
      scheduledAt: window.scheduledAt,
      formatNotes: window.formatNotes,
      ...counts,
    });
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

signupRoutes.patch("/signups/:signupId/link", requireAdmin, async (request, response, next) => {
  try {
    const { signupId } = uuidParams("signupId").parse(request.params);
    const { playerKey } = linkPlayerSchema.parse(request.body);
    response.json(await linkSignupToPlayer(signupId, playerKey));
  } catch (error) {
    next(error);
  }
});
