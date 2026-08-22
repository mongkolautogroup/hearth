import { describe, expect, it, beforeEach, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", () => ({
  getOnboardingState: vi.fn(),
  completeOnboarding: vi.fn(),
  hasCompletedOnboarding: vi.fn(),
  isMatchParticipant: vi.fn(),
  isMatchBlocked: vi.fn(),
  countRecentMessages: vi.fn(),
  getProfileByUserId: vi.fn(),
  createMessage: vi.fn(),
  createDatePlan: vi.fn(),
  listDatePlans: vi.fn(),
  updateDatePlanStatus: vi.fn(),
  listSafetyCases: vi.fn(),
  updateSafetyCase: vi.fn(),
  recordSwipe: vi.fn(),
}));

import * as db from "./db";
import { profileRouter } from "./routers/profile";
import { safetyRouter } from "./routers/safety";
import { matchingRouter } from "./routers/matching";
import { adminRouter } from "./routers/admin";

function context(role: "user" | "admin" = "user"): TrpcContext {
  return {
    user: { id: 7, openId: "version1-user", name: "Member", email: null, loginMethod: "manus", role, createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { headers: { "x-safematch-language": "en" }, protocol: "https", get: () => "safematch.test" } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

const onboardingInput = {
  displayName: "Nira", age: 26, gender: "woman", city: "Bangkok", memberRole: "chooser" as const,
  relationshipIntent: "dating" as const, languages: ["th" as const], interests: ["Art"], consentSafetyScan: true, privacyDiscoverable: true,
};

beforeEach(() => vi.clearAllMocks());

describe("Version 1.0 member routes", () => {
  it("reads and completes onboarding through the profile router", async () => {
    const completed = { completed: true, profile: { userId: 7, ...onboardingInput } };
    vi.mocked(db.getOnboardingState).mockResolvedValue({ completed: false, profile: { userId: 7 } } as never);
    vi.mocked(db.completeOnboarding).mockResolvedValue(completed as never);
    const caller = profileRouter.createCaller(context());
    await expect(caller.onboarding.state()).resolves.toMatchObject({ completed: false });
    await expect(caller.onboarding.complete(onboardingInput)).resolves.toEqual(completed);
    expect(db.completeOnboarding).toHaveBeenCalledWith(7, onboardingInput);
  });

  it("prevents match swipe and messaging before onboarding is complete", async () => {
    vi.mocked(db.hasCompletedOnboarding).mockResolvedValue(false);
    const matching = matchingRouter.createCaller(context());
    const safety = safetyRouter.createCaller(context());
    await expect(matching.swipe({ targetUserId: 9, decision: "like" })).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    await expect(safety.sendMessage({ matchId: 3, body: "hello", confirmRisk: false })).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
  });

  it("creates, lists, and updates a private date plan for an onboarded member", async () => {
    vi.mocked(db.hasCompletedOnboarding).mockResolvedValue(true);
    vi.mocked(db.createDatePlan).mockResolvedValue({ id: 3, userId: 7, status: "planned" } as never);
    vi.mocked(db.listDatePlans).mockResolvedValue([{ id: 3, userId: 7, status: "planned" }] as never);
    vi.mocked(db.updateDatePlanStatus).mockResolvedValue({ id: 3, userId: 7, status: "checked_in" } as never);
    const caller = safetyRouter.createCaller(context());
    const plannedAt = new Date("2026-09-12T11:00:00.000Z");
    await expect(caller.datePlan.create({ plannedAt, venueArea: "อโศก", trustedContactName: "May", trustedContactPhone: "0812345678" })).resolves.toMatchObject({ id: 3, status: "planned" });
    await expect(caller.datePlan.list()).resolves.toHaveLength(1);
    await expect(caller.datePlan.updateStatus({ id: 3, status: "checked_in" })).resolves.toMatchObject({ status: "checked_in" });
    expect(db.createDatePlan).toHaveBeenCalledWith(expect.objectContaining({ userId: 7, venueArea: "อโศก" }));
  });
});

describe("Version 1.0 moderation routes", () => {
  it("allows an admin to update an assigned case with status, priority, and a review note", async () => {
    vi.mocked(db.updateSafetyCase).mockResolvedValue({ id: 42, status: "resolved", priority: "high", resolutionNote: "Reviewed" } as never);
    const caller = adminRouter.createCaller(context("admin"));
    await expect(caller.updateSafetyCase({ id: 42, status: "resolved", priority: "high", resolutionNote: "Reviewed" })).resolves.toMatchObject({ id: 42, status: "resolved" });
    expect(db.updateSafetyCase).toHaveBeenCalledWith({ id: 42, reviewerUserId: 7, status: "resolved", priority: "high", resolutionNote: "Reviewed" });
  });
});
