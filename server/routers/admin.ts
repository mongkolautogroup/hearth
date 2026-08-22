import { z } from "zod";
import * as db from "../db";
import { adminProcedure, router } from "../_core/trpc";

export const adminRouter = router({
  safetyCases: adminProcedure
    .input(z.object({ limit: z.number().int().min(1).max(100).default(50) }))
    .query(({ input }) => db.listSafetyCases(input.limit)),
  updateSafetyCase: adminProcedure
    .input(z.object({
      id: z.number().int().positive(),
      status: z.enum(["received", "reviewing", "resolved"]),
      priority: z.enum(["low", "medium", "high", "urgent"]),
      resolutionNote: z.string().trim().max(1000).optional(),
    }))
    .mutation(({ ctx, input }) => db.updateSafetyCase({ ...input, reviewerUserId: ctx.user.id })),
});
