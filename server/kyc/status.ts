import type { KycOutcome } from "./types";

export type VerificationState = "not_started" | "pending" | "approved" | "rejected" | "needs_review" | "provider_unavailable";

export function toVerificationState(outcome: KycOutcome): VerificationState {
  return outcome;
}

export function isTerminalKycOutcome(outcome: KycOutcome) {
  return outcome === "approved" || outcome === "rejected";
}
