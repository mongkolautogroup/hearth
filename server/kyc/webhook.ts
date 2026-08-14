import type { Express, Request, Response } from "express";
import { getKycProvider, applyKycWebhookCallback } from "./service";
import { getServerMessage } from "../i18n";

type RequestWithRawBody = Request & { rawBody?: Buffer };

/**
 * Each provider adapter authenticates its own callback signature before an
 * outcome can touch application data. Raw bytes are passed through unchanged.
 */
export function registerKycWebhook(app: Express) {
  app.post("/api/kyc/callback/:providerId", async (req: RequestWithRawBody, res: Response) => {
    const provider = getKycProvider(req.params.providerId);
    if (!provider) {
      res.status(404).json({ received: false, code: "provider_not_configured", message: getServerMessage(req, "kyc_provider_unavailable") });
      return;
    }

    try {
      const callback = await applyKycWebhookCallback({
        provider,
        payload: req.body,
        rawBody: req.rawBody ?? Buffer.alloc(0),
        headers: req.headers,
      });
      res.status(200).json({ received: true, outcome: callback.outcome });
    } catch (error) {
      console.warn("[KYC] Callback verification failed", error);
      res.status(401).json({ received: false, code: "callback_verification_failed", message: getServerMessage(req, "kyc_callback_failed") });
    }
  });
}
