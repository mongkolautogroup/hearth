import { describe, expect, it } from "vitest";

describe("Netlify credentials", () => {
  it("can access the authenticated user endpoint with the project secret", async () => {
    const token = process.env.NETLIFY_AUTH_TOKEN;
    expect(token).toBeTruthy();

    const response = await fetch("https://api.netlify.com/api/v1/user", {
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(response.ok).toBe(true);
    const user = await response.json() as { id?: string };
    expect(user.id).toBeTruthy();
  }, 15_000);
});
