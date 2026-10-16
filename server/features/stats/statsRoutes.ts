import { Router } from "express";
import { z } from "zod";
import { getStats } from "./statsRepository.js";

export const statsRoutes = Router();

statsRoutes.get("/", async (request, response, next) => {
  try {
    const query = z
      .object({
        period: z.enum(["day", "month"]).default("day"),
        start: z.string().datetime(),
        end: z.string().datetime(),
      })
      .parse(request.query);
    response.json(await getStats(query.period, query.start, query.end));
  } catch (error) {
    next(error);
  }
});
