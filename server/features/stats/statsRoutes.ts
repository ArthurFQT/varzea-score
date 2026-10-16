import { Router } from "express";
import { z } from "zod";
import { getStats } from "./statsRepository.js";

export const statsRoutes = Router();

statsRoutes.get("/", async (request, response, next) => {
  try {
    const query = z
      .object({
        start: z.string().datetime(),
        end: z.string().datetime(),
      })
      .refine((range) => new Date(range.start) < new Date(range.end), {
        path: ["end"],
        message: "End date must be later than start date",
      })
      .parse(request.query);
    response.json(await getStats(query.start, query.end));
  } catch (error) {
    next(error);
  }
});
