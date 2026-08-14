import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { assessSafetyWithAI } from "../aiSafety";
import * as db from "../db";
import { assessSafetyRules } from "../safety";
import { getServerMessage } from "../i18n";
import { protectedProcedure, router } from "../_core/trpc";

export const safetyRouter = router({
  sendMessage: protectedProcedure
    .input(z.object({ matchId: z.number().int().positive(), body: z.string().trim().min(1).max(2000), confirmRisk: z.boolean().default(false) }))
    .mutation(async ({ ctx, input }) => {
      if (!(await db.isMatchParticipant(input.matchId, ctx.user.id))) throw new TRPCError({ code: "FORBIDDEN", message: getServerMessage(ctx.req, "match_forbidden") });
      if (await db.isMatchBlocked(input.matchId, ctx.user.id)) {
        throw new TRPCError({ code: "FORBIDDEN", message: getServerMessage(ctx.req, "match_blocked") });
      }
      const profile = await db.getProfileByUserId(ctx.user.id);
      const assessment = profile?.consentSafetyScan ? await assessSafetyWithAI(input.body) : assessSafetyRules(input.body);
      if (assessment.risk === "high" && !input.confirmRisk) {
        return { sent: false as const, needsConfirmation: true as const, assessment };
      }
      const message = await db.createMessage(input.matchId, ctx.user.id, input.body, assessment);
      return { sent: true as const, needsConfirmation: false as const, assessment, message };
    }),
  report: protectedProcedure
    .input(z.object({
      targetUserId: z.number().int().positive(),
      category: z.enum(["scam", "harassment", "impersonation", "inappropriate", "other"]),
      detail: z.string().trim().max(1000).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (input.targetUserId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: getServerMessage(ctx.req, "own_profile") });
      await db.createReport({ reporterUserId: ctx.user.id, ...input });
      return { received: true as const };
    }),
  block: protectedProcedure
    .input(z.object({ targetUserId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      if (input.targetUserId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: getServerMessage(ctx.req, "own_profile") });
      await db.blockUser(ctx.user.id, input.targetUserId);
      return { blocked: true as const };
    }),
  rating: router({
    summary: protectedProcedure
      .input(z.object({ userId: z.number().int().positive() }))
      .query(({ input }) => db.getRatingSummary(input.userId)),
    submit: protectedProcedure
      .input(z.object({ matchId: z.number().int().positive(), targetUserId: z.number().int().positive(), rating: z.number().int().min(1).max(5) }))
      .mutation(async ({ ctx, input }) => {
        if (!(await db.isMatchParticipant(input.matchId, ctx.user.id))) throw new TRPCError({ code: "FORBIDDEN", message: getServerMessage(ctx.req, "match_forbidden") });
        await db.submitRating(ctx.user.id, input.targetUserId, input.matchId, input.rating);
        return { saved: true as const };
      }),
  }),
});
