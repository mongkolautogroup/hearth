import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function context(role: "user" | "admin"): TrpcContext {
  return {
    user: { id: 22, openId: "test-admin-access", name: "Test", email: null, loginMethod: "manus", role, createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
    req: { headers: { "x-safematch-language": "en" } } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("admin moderation router", () => {
  it("rejects a non-admin before it can query moderation cases", async () => {
    const caller = appRouter.createCaller(context("user"));
    await expect(caller.admin.safetyCases({ limit: 10 })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
