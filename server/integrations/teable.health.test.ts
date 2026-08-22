import { describe, expect, it } from "vitest";

const teableToken = process.env.TEABLE_API_TOKEN;
const teableBaseId = process.env.TEABLE_BASE_ID;

describe("Teable credentials", () => {
  it("can list tables in the configured Hearth base", async () => {
    expect(teableToken, "TEABLE_API_TOKEN must be configured").toBeTruthy();
    expect(teableBaseId, "TEABLE_BASE_ID must be configured").toBeTruthy();

    const response = await fetch(`https://app.teable.ai/api/base/${teableBaseId}/table`, {
      headers: { Authorization: `Bearer ${teableToken}` },
    });

    expect(response.ok, `Teable table access failed with HTTP ${response.status}`).toBe(true);
    const payload = await response.json() as { data?: unknown } | unknown[];
    expect(Array.isArray(payload) || Array.isArray((payload as { data?: unknown })?.data)).toBe(true);
  }, 15_000);
});
