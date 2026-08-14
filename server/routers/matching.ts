import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "../db";
import { hasComplementaryRoles } from "../matchingPolicy";
import { protectedProcedure, router } from "../_core/trpc";

export const matchingRouter = router({
  swipe: protectedProcedure
    .input(z.object({ targetUserId: z.number().int().positive(), decision: z.enum(["like", "pass"]) }))
    .mutation(async ({ ctx, input }) => {
      if (input.targetUserId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot swipe your own profile." });
      const mine = await db.getProfileByUserId(ctx.user.id);
      const target = await db.getProfileByUserId(input.targetUserId);
      if (!hasComplementaryRoles(mine?.memberRole, target?.memberRole)) {
        throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Matching requires complementary member roles." });
      }
      return db.recordSwipe(ctx.user.id, input.targetUserId, input.decision);
    }),
  list: protectedProcedure.query(({ ctx }) => db.listMatchesForUser(ctx.user.id)),
  messages: protectedProcedure
    .input(z.object({ matchId: z.number().int().positive() }))
    .query(async ({ ctx, input }) => {
      if (!(await db.isMatchParticipant(input.matchId, ctx.user.id))) throw new TRPCError({ code: "FORBIDDEN" });
      return db.listMessages(input.matchId);
    }),
});
