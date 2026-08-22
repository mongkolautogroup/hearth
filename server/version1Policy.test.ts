import { describe, expect, it } from "vitest";
import { MAX_MESSAGES_PER_WINDOW, canUseMemberFeature, isMessageRateLimited } from "./version1Policy";

describe("Version 1.0 safety policy", () => {
  it("requires onboarding before a member feature can be used", () => {
    expect(canUseMemberFeature(false)).toBe(false);
    expect(canUseMemberFeature(true)).toBe(true);
  });

  it("starts rate limiting at the configured message threshold", () => {
    expect(isMessageRateLimited(MAX_MESSAGES_PER_WINDOW - 1)).toBe(false);
    expect(isMessageRateLimited(MAX_MESSAGES_PER_WINDOW)).toBe(true);
  });
});
