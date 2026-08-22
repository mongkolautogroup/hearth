import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { matchingRouter } from "./routers/matching";
import { profileRouter } from "./routers/profile";
import { safetyRouter } from "./routers/safety";
import { adminRouter } from "./routers/admin";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(() => ({ success: true } as const)),
  }),
  profile: profileRouter,
  matching: matchingRouter,
  safety: safetyRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
