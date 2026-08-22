import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "../db";
import { hasComplementaryRoles } from "../matchingPolicy";
import { getServerMessage } from "../i18n";
import { protectedProcedure, router } from "../_core/trpc";

export const matchingRouter = router({
  swipe: protectedProcedure
    .input(z.object({ targetUserId: z.number().int().positive(), decision: z.enum(["like", "pass"]) }))
    .mutation(async ({ ctx, input }) => {
      if (input.targetUserId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: getServerMessage(ctx.req, "own_profile") });
      if (!(await db.hasCompletedOnboarding(ctx.user.id))) {
        throw new TRPCError({ code: "PRECONDITION_FAILED", message: getServerMessage(ctx.req, "onboarding_required") });
      }
      const mine = await db.getProfileByUserId(ctx.user.id);
      const target = await db.getProfileByUserId(input.targetUserId);
      if (!hasComplementaryRoles(mine?.memberRole, target?.memberRole)) {
        throw new TRPCError({ code: "PRECONDITION_FAILED", message: getServerMessage(ctx.req, "incompatible_role") });
      }
      return db.recordSwipe(ctx.user.id, input.targetUserId, input.decision);
    }),
  list: protectedProcedure.query(({ ctx }) => db.listMatchesForUser(ctx.user.id)),
  messages: protectedProcedure
    .input(z.object({ matchId: z.number().int().positive() }))
    .query(async ({ ctx, input }) => {
      if (!(await db.isMatchParticipant(input.matchId, ctx.user.id))) throw new TRPCError({ code: "FORBIDDEN", message: getServerMessage(ctx.req, "match_forbidden") });
      return db.listMessages(input.matchId);
    }),
});
