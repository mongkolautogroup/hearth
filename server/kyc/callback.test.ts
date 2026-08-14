import crypto from "node:crypto";
import express from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

const database = vi.hoisted(() => ({
  getLatestVerificationRequest: vi.fn(),
  applyExternalVerificationOutcome: vi.fn(),
  recordExternalVerificationSession: vi.fn(),
}));

vi.mock("../db", () => database);

import { applyKycWebhookCallback, getKycVerificationStatus, registerKycProvider } from "./service";
import type { KycProvider } from "./types";
import { registerKycWebhook } from "./webhook";

function createProvider(outcome: "pending" | "approved" | "rejected" = "pending"): KycProvider {
  return {
    id: "test-kyc",
    createSession: vi.fn(),
    getSessionStatus: vi.fn().mockResolvedValue({ externalReference: "session-1", outcome }),
    verifyCallback: vi.fn().mockResolvedValue({ externalReference: "session-1", outcome: "approved", receivedAt: new Date() }),
  };
}

describe("KYC status and callback flow", () => {
  beforeEach(() => vi.clearAllMocks());

  it("reads the external pending state without changing the member profile", async () => {
    const provider = createProvider();
    registerKycProvider(provider, { active: true });
    database.getLatestVerificationRequest.mockResolvedValue({ providerReference: "test-kyc:session-1", status: "submitted" });

    await expect(getKycVerificationStatus(25)).resolves.toEqual({
      state: "pending",
      providerId: "test-kyc",
      externalReference: "session-1",
    });
    expect(database.applyExternalVerificationOutcome).not.toHaveBeenCalled();
  });

  it("passes untouched bytes to the provider adapter before applying a verified callback", async () => {
    const provider = createProvider();
    const rawBody = Buffer.from('{"event":"verified"}');
    const headers = { "x-signature": "signed-by-provider" };

    const callback = await applyKycWebhookCallback({ provider, payload: { event: "verified" }, rawBody, headers });

    expect(provider.verifyCallback).toHaveBeenCalledWith({ payload: { event: "verified" }, rawBody, headers });
    expect(database.applyExternalVerificationOutcome).toHaveBeenCalledWith("session-1", "approved");
    expect(callback.outcome).toBe("approved");
  });

  it.each(["approved", "rejected"] as const)("syncs the %s provider status back to the verification record", async outcome => {
    const provider = createProvider(outcome);
    registerKycProvider(provider, { active: true });
    database.getLatestVerificationRequest.mockResolvedValue({ providerReference: "test-kyc:session-1", status: "submitted" });

    await expect(getKycVerificationStatus(25)).resolves.toMatchObject({ state: outcome, providerId: "test-kyc" });
    expect(database.applyExternalVerificationOutcome).toHaveBeenCalledWith("session-1", outcome);
  });

  it("accepts only callbacks whose provider adapter validates the raw-body signature", async () => {
    const secret = "adapter-test-secret";
    const provider: KycProvider = {
      id: "signed-test-kyc",
      createSession: vi.fn(),
      getSessionStatus: vi.fn(),
      verifyCallback: async ({ rawBody, headers }) => {
        const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
        if (headers["x-kyc-signature"] !== expected) throw new Error("Invalid signature");
        return { externalReference: "session-signed", outcome: "approved", receivedAt: new Date() };
      },
    };
    registerKycProvider(provider, { active: true });
    const app = express();
    app.use(express.json({ verify: (req, _res, buffer) => { (req as express.Request & { rawBody?: Buffer }).rawBody = Buffer.from(buffer); } }));
    registerKycWebhook(app);
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Could not start test callback server");
    const body = JSON.stringify({ event: "completed" });
    const signature = crypto.createHmac("sha256", secret).update(body).digest("hex");

    try {
      const accepted = await fetch(`http://127.0.0.1:${address.port}/api/kyc/callback/signed-test-kyc`, { method: "POST", headers: { "content-type": "application/json", "x-kyc-signature": signature }, body });
      expect(accepted.status).toBe(200);
      expect(database.applyExternalVerificationOutcome).toHaveBeenCalledWith("session-signed", "approved");

      const rejected = await fetch(`http://127.0.0.1:${address.port}/api/kyc/callback/signed-test-kyc`, { method: "POST", headers: { "content-type": "application/json", "x-kyc-signature": "bad", "x-safematch-language": "zh" }, body });
      expect(rejected.status).toBe(401);
      await expect(rejected.json()).resolves.toMatchObject({ code: "callback_verification_failed", message: expect.stringContaining("真实性") });

      const unknown = await fetch(`http://127.0.0.1:${address.port}/api/kyc/callback/missing-adapter`, { method: "POST", headers: { "content-type": "application/json", "x-safematch-language": "en" }, body });
      expect(unknown.status).toBe(404);
      await expect(unknown.json()).resolves.toMatchObject({ code: "provider_not_configured", message: expect.stringContaining("not configured") });
    } finally {
      await new Promise<void>(resolve => server.close(() => resolve()));
    }
  });
});
