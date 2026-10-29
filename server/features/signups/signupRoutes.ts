import { Router } from "express";
import { requireAdmin, requireAuth } from "../auth/authMiddleware.js";
import { uuidParams } from "../../http/paramSchemas.js";
import {
  closeSignupWindow,
  getMySignup,
  getOpenSignupWindow,
  linkSignupToPlayer,
  listSignupsForWindow,
  openSignupWindow,
  upsertSignup,
  withdrawSignup,
} from "./signupRepository.js";
import { confirmSchema, linkPlayerSchema, openWindowSchema } from "./signupSchemas.js";

export const signupRoutes = Router();

signupRoutes.post("/window", requireAdmin, async (request, response, next) => {
  try {
    const { title } = openWindowSchema.parse(request.body);
    response.status(201).json(await openSignupWindow(title, request.user!.id));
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
    response.json(window ? { id: window.id, title: window.title } : null);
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
