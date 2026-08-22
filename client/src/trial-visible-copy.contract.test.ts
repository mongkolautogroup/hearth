import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const visibleRouteFiles = [
  "client/src/App.tsx",
  "client/src/components/AppShell.tsx",
  "client/src/components/TrustScore.tsx",
  "client/src/components/TrustScoreLocalized.tsx",
  "client/src/contexts/LanguageContext.tsx",
  "client/src/pages/Home.tsx",
  "client/src/pages/Onboarding.tsx",
  "client/src/pages/ProfileLocalized.tsx",
  "client/src/pages/Discover.tsx",
  "client/src/pages/Matches.tsx",
  "client/src/pages/ChatLocalized.tsx",
  "client/src/pages/SafetyV1.tsx",
];

describe("trial visible-route content boundary", () => {
  it("does not present KYC or identity-document flows in user-facing trial routes", () => {
    const source = visibleRouteFiles.map(file => readFileSync(resolve(process.cwd(), file), "utf8")).join("\n");
    expect(source).not.toMatch(/\bKYC\b|identity documents?|identity verification|verified identity|\bverified\b|\bunverified\b|verification:|เอกสารยืนยัน|เอกสารระบุตัวตน|ยืนยันตัวตน|身份文件|身份验证/i);
  });
});
