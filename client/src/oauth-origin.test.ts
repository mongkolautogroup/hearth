import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("OAuth redirect origin", () => {
  it("derives the callback from the active browser origin rather than a fixed hostname", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/const.ts"), "utf8");
    expect(source).toContain("${window.location.origin}/api/oauth/callback");
    expect(source).not.toContain("hearth-thailand.netlify.app");
  });
});
