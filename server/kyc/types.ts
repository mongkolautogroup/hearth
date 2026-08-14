export type KycSessionRequest = {
  userId: number;
  displayName: string;
  returnUrl: string;
};

export type KycSession = {
  providerId: string;
  externalReference: string;
  handoffUrl: string;
  expiresAt?: Date;
};

export type KycOutcome = "pending" | "approved" | "rejected" | "needs_review";

export type KycCallback = {
  externalReference: string;
  outcome: KycOutcome;
  receivedAt: Date;
};

export type KycStatus = {
  externalReference: string;
  outcome: KycOutcome;
  updatedAt?: Date;
};

export type KycCallbackInput = {
  payload: unknown;
  rawBody: Buffer;
  headers: Record<string, string | string[] | undefined>;
};

/**
 * Provider-neutral contract. Provider adapters must process selfie/ID documents
 * in their own secure experience and return only an opaque reference plus outcome.
 */
export interface KycProvider {
  readonly id: string;
  createSession(request: KycSessionRequest): Promise<KycSession>;
  getSessionStatus(externalReference: string): Promise<KycStatus>;
  verifyCallback(input: KycCallbackInput): Promise<KycCallback>;
}

export type KycStartResult =
  | { ready: true; handoffUrl: string; externalReference: string; providerId: string }
  | { ready: false; reason: "provider_not_configured" };
