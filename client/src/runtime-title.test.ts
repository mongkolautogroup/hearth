import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("Hearth runtime title", () => {
  it("uses Hearth as the browser title and configured application title", () => {
    const html = readFileSync(resolve(process.cwd(), "client/index.html"), "utf8");
    expect(html).toContain("<title>Hearth</title>");
    expect(process.env.VITE_APP_TITLE).toBe("Hearth");
  });
});
