import * as db from "../db";
import { isTerminalKycOutcome, toVerificationState, type VerificationState } from "./status";
import type { KycCallback, KycProvider, KycStartResult } from "./types";

const providers = new Map<string, KycProvider>();
let activeProviderId: string | null = null;

/** Call during server startup once a vetted KYC provider adapter is configured. */
export function registerKycProvider(provider: KycProvider, options: { active?: boolean } = {}) {
  providers.set(provider.id, provider);
  if (options.active || !activeProviderId) activeProviderId = provider.id;
}

export function setActiveKycProvider(providerId: string) {
  if (!providers.has(providerId)) throw new Error("Cannot activate an unregistered KYC provider");
  activeProviderId = providerId;
}

export function getKycProvider(providerId: string) {
  return providers.get(providerId) ?? null;
}

function getActiveProvider() {
  return activeProviderId ? providers.get(activeProviderId) ?? null : null;
}

export function getKycConfiguration() {
  return {
    configured: Boolean(getActiveProvider()),
    providerId: getActiveProvider()?.id ?? null,
    documentStorage: "external_provider_only" as const,
  };
}

export async function beginKycVerification(input: {
  userId: number;
  displayName: string;
  returnUrl: string;
}): Promise<KycStartResult> {
  const provider = getActiveProvider();
  if (!provider) return { ready: false, reason: "provider_not_configured" };

  const session = await provider.createSession(input);
  await db.recordExternalVerificationSession({
    userId: input.userId,
    providerId: session.providerId,
    externalReference: session.externalReference,
  });
  return {
    ready: true,
    handoffUrl: session.handoffUrl,
    externalReference: session.externalReference,
    providerId: session.providerId,
  };
}

/**
 * This function is intentionally provider-agnostic. A future provider route
 * calls its adapter's verifyCallback first, then passes the normalized result here.
 */
export async function applyKycCallback(provider: KycProvider, payload: unknown, headers: Record<string, string | string[] | undefined>) {
  const callback: KycCallback = await provider.verifyCallback({ payload, rawBody: Buffer.alloc(0), headers });
  await db.applyExternalVerificationOutcome(callback.externalReference, callback.outcome);
  return callback;
}

export async function applyKycWebhookCallback(input: {
  provider: KycProvider;
  payload: unknown;
  rawBody: Buffer;
  headers: Record<string, string | string[] | undefined>;
}) {
  const callback = await input.provider.verifyCallback({ payload: input.payload, rawBody: input.rawBody, headers: input.headers });
  await db.applyExternalVerificationOutcome(callback.externalReference, callback.outcome);
  return callback;
}

export async function getKycVerificationStatus(userId: number): Promise<{ state: VerificationState; providerId: string | null; externalReference: string | null }> {
  const record = await db.getLatestVerificationRequest(userId);
  if (!record) return { state: "not_started", providerId: null, externalReference: null };
  if (!record.providerReference) return { state: record.status === "approved" ? "approved" : record.status === "rejected" ? "rejected" : "pending", providerId: null, externalReference: null };

  const separator = record.providerReference.indexOf(":");
  const providerId = record.providerReference.slice(0, separator);
  const externalReference = record.providerReference.slice(separator + 1);
  const provider = getKycProvider(providerId);
  if (!provider) return { state: "provider_unavailable", providerId, externalReference };

  const status = await provider.getSessionStatus(externalReference);
  if (isTerminalKycOutcome(status.outcome)) {
    await db.applyExternalVerificationOutcome(externalReference, status.outcome);
  }
  return { state: toVerificationState(status.outcome), providerId, externalReference };
}
