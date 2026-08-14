import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "../db";
import { protectedProcedure, router } from "../_core/trpc";

const profileInput = z.object({
  displayName: z.string().trim().min(2).max(80),
  age: z.number().int().min(18).max(99),
  gender: z.string().trim().min(1).max(48),
  memberRole: z.enum(["chooser", "chosen"]),
  bio: z.string().trim().max(500).optional(),
  city: z.string().trim().max(100).optional(),
  languages: z.array(z.enum(["th", "en", "zh"])).min(1).max(3),
  interests: z.array(z.string().trim().min(1).max(32)).max(12),
  photoUrl: z.string().url().optional(),
  consentSafetyScan: z.boolean(),
});

export const profileRouter = router({
  mine: protectedProcedure.query(({ ctx }) => db.ensureProfile(ctx.user.id, ctx.user.name ?? undefined)),
  update: protectedProcedure.input(profileInput).mutation(({ ctx, input }) => db.updateProfile(ctx.user.id, input)),
  suggestions: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(20).default(8) }))
    .query(({ ctx, input }) => db.listRoleBasedSuggestions(ctx.user.id, input.limit)),
  verification: router({
    start: protectedProcedure
      .input(z.object({ consentToReview: z.literal(true) }))
      .mutation(async ({ ctx }) => {
        const profile = await db.getProfileByUserId(ctx.user.id);
        if (!profile?.memberRole) {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Complete your profile before verification." });
        }
        await db.submitVerificationRequest(ctx.user.id);
        return { status: "pending" as const };
      }),
  }),
});
