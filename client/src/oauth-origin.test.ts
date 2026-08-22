import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("Netlify Identity launcher", () => {
  it("opens Hearth's internal auth route without a Manus callback or fixed hostname", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/const.ts"), "utf8");
    expect(source).toContain('window.location.assign("/auth")');
    expect(source).not.toContain("/api/oauth/callback");
    expect(source).not.toContain("hearth-thailand.netlify.app");
    expect(source).not.toContain("VITE_OAUTH_PORTAL_URL");
  });
});
