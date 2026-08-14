import { describe, expect, it } from "vitest";
import { getKycOutcomePersistence } from "../db";

describe("KYC outcome persistence", () => {
  it("keeps pending verification pending without a review timestamp", () => {
    expect(getKycOutcomePersistence("pending")).toEqual({
      requestStatus: "submitted",
      profileStatus: "pending",
      shouldSetReviewedAt: false,
    });
  });

  it("maps approved verification to an approved request and verified profile", () => {
    expect(getKycOutcomePersistence("approved")).toEqual({
      requestStatus: "approved",
      profileStatus: "verified",
      shouldSetReviewedAt: true,
    });
  });

  it("maps rejected verification to a rejected request and limited profile", () => {
    expect(getKycOutcomePersistence("rejected")).toEqual({
      requestStatus: "rejected",
      profileStatus: "limited",
      shouldSetReviewedAt: true,
    });
  });
});
