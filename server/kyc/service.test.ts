import { describe, expect, it } from "vitest";
import { getKycConfiguration } from "./service";
import { isTerminalKycOutcome, toVerificationState } from "./status";

describe("KYC provider abstraction", () => {
  it("starts in a safe unconfigured state without accepting identity documents", () => {
    expect(getKycConfiguration()).toEqual({
      configured: false,
      providerId: null,
      documentStorage: "external_provider_only",
    });
  });

  it("preserves pending, approved, rejected, and review states for a future provider adapter", () => {
    expect(toVerificationState("pending")).toBe("pending");
    expect(toVerificationState("needs_review")).toBe("needs_review");
    expect(isTerminalKycOutcome("approved")).toBe(true);
    expect(isTerminalKycOutcome("rejected")).toBe(true);
    expect(isTerminalKycOutcome("pending")).toBe(false);
  });
});
