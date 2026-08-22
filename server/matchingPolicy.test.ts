import { describe, expect, it } from "vitest";
import { canAccessMatch, hasComplementaryRoles, rankRoleBasedSuggestions, targetRoleFor } from "./matchingPolicy";

describe("matching policy", () => {
  it("only recommends across complementary Chooser and Chosen roles", () => {
    expect(hasComplementaryRoles("chooser", "chosen")).toBe(true);
    expect(hasComplementaryRoles("chosen", "chooser")).toBe(true);
    expect(hasComplementaryRoles("chooser", "chooser")).toBe(false);
    expect(hasComplementaryRoles("chosen", null)).toBe(false);
    expect(targetRoleFor("chooser")).toBe("chosen");
  });

  it("limits chat access to the two members in a match", () => {
    const match = { firstUserId: 4, secondUserId: 9 };
    expect(canAccessMatch(match, 4)).toBe(true);
    expect(canAccessMatch(match, 9)).toBe(true);
    expect(canAccessMatch(match, 10)).toBe(false);
  });

  it("ranks eligible complementary-role profiles by shared interests and languages in trial mode", () => {
    const viewer = { memberRole: "chooser" as const, interests: ["coffee", "art"], languages: ["th", "en"] };
    const ranked = rankRoleBasedSuggestions(viewer, [
      { userId: 1, memberRole: "chosen" as const, interests: ["music"], languages: ["th"], identityStatus: "verified" as const, updatedAt: new Date("2026-01-02") },
      { userId: 2, memberRole: "chosen" as const, interests: ["coffee", "art"], languages: ["th", "en"], identityStatus: "verified" as const, updatedAt: new Date("2026-01-01") },
      { userId: 3, memberRole: "chooser" as const, interests: ["coffee", "art"], languages: ["th", "en"], identityStatus: "verified" as const, updatedAt: new Date("2026-01-03") },
      { userId: 4, memberRole: "chosen" as const, interests: ["coffee", "art"], languages: ["th", "en"], identityStatus: "pending" as const, updatedAt: new Date("2026-01-04") },
    ], 99, 8);

    expect(ranked.map(item => item.userId)).toEqual([4, 2, 1]);
  });
});
