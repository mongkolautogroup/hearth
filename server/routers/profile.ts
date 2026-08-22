import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "../db";
import { beginKycVerification, getKycConfiguration, getKycVerificationStatus } from "../kyc/service";
import { getServerMessage } from "../i18n";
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

const onboardingInput = profileInput.extend({
  relationshipIntent: z.enum(["long_term", "dating", "friendship", "undecided"]),
  privacyDiscoverable: z.boolean(),
});

export const profileRouter = router({
  mine: protectedProcedure.query(({ ctx }) => db.ensureProfile(ctx.user.id, ctx.user.name ?? undefined)),
  onboarding: router({
    state: protectedProcedure.query(({ ctx }) => db.getOnboardingState(ctx.user.id)),
    complete: protectedProcedure.input(onboardingInput).mutation(({ ctx, input }) => db.completeOnboarding(ctx.user.id, input)),
  }),
  update: protectedProcedure.input(profileInput).mutation(({ ctx, input }) => db.updateProfile(ctx.user.id, input)),
  suggestions: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(20).default(8) }))
    .query(({ ctx, input }) => db.listRoleBasedSuggestions(ctx.user.id, input.limit)),
  verification: router({
    configuration: protectedProcedure.query(() => getKycConfiguration()),
    status: protectedProcedure.query(({ ctx }) => getKycVerificationStatus(ctx.user.id)),
    start: protectedProcedure
      .input(z.object({ consentToReview: z.literal(true), returnUrl: z.string().url() }))
      .mutation(async ({ ctx, input }) => {
        const profile = await db.getProfileByUserId(ctx.user.id);
        if (!profile?.memberRole) {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: getServerMessage(ctx.req, "profile_required") });
        }
        let returnUrl: URL;
        try {
          returnUrl = new URL(input.returnUrl);
        } catch {
          throw new TRPCError({ code: "BAD_REQUEST", message: getServerMessage(ctx.req, "return_url") });
        }
        const requestOrigin = `${ctx.req.protocol}://${ctx.req.get("host")}`;
        if (returnUrl.origin !== requestOrigin) {
          throw new TRPCError({ code: "BAD_REQUEST", message: getServerMessage(ctx.req, "return_url") });
        }
        return beginKycVerification({
          userId: ctx.user.id,
          displayName: profile.displayName,
          returnUrl: returnUrl.toString(),
        });
      }),
  }),
});
