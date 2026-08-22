import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import apiHandler, { config } from "../netlify/functions/api";

describe("Netlify deployment configuration", () => {
  it("exports the Hearth API as a modern Netlify Function", () => {
    expect(typeof apiHandler).toBe("function");
    expect(config.path).toBe("/api/*");
  });

  it("keeps API requests on the serverless function and browser routes on the SPA", () => {
    const config = readFileSync(resolve(process.cwd(), "netlify.toml"), "utf8");
    expect(config).toContain('publish = "dist/public"');
    expect(config).toContain('node_bundler = "esbuild"');
    expect(config).not.toContain("external_node_modules");
    expect(config).toContain('from = "/api/*"');
    expect(config).toContain('to = "/.netlify/functions/api/:splat"');
    expect(config).toContain('from = "/*"');
    expect(config).toContain('to = "/index.html"');
  });
});
