import { describe, expect, it } from "vitest";
import { getRequestLanguage, getServerMessage } from "./i18n";

describe("server error localization", () => {
  it("uses Thai as the safe default language", () => {
    expect(getRequestLanguage({ headers: {} })).toBe("th");
    expect(getServerMessage({ headers: {} }, "match_forbidden")).toContain("ไม่มีสิทธิ์");
  });

  it("returns English and Chinese messages from the client language header", () => {
    expect(getServerMessage({ headers: { "x-safematch-language": "en" } }, "match_blocked")).toContain("Messaging");
    expect(getServerMessage({ headers: { "x-safematch-language": "zh" } }, "own_profile")).toContain("自己的资料");
  });

  it("uses one clear localized message for invalid inputs and malformed request data", () => {
    expect(getServerMessage({ headers: { "x-safematch-language": "en" } }, "invalid_input")).toContain("check");
    expect(getServerMessage({ headers: { "x-safematch-language": "zh" } }, "invalid_input")).toContain("检查");
  });

  it("localizes authentication, authorization, and unexpected-system errors", () => {
    const thai = { headers: { "x-safematch-language": "th" } };
    const english = { headers: { "x-safematch-language": "en" } };
    const chinese = { headers: { "x-safematch-language": "zh" } };
    expect(getServerMessage(thai, "unauthorized")).toContain("เข้าสู่ระบบ");
    expect(getServerMessage(english, "admin_only")).toContain("administrative");
    expect(getServerMessage(chinese, "internal_error")).toContain("系统");
  });

  it("localizes KYC webhook failures without exposing provider internals", () => {
    expect(getServerMessage({ headers: { "x-safematch-language": "th" } }, "kyc_provider_unavailable")).toContain("ยังไม่ได้ตั้งค่า");
    expect(getServerMessage({ headers: { "x-safematch-language": "en" } }, "kyc_callback_failed")).toContain("authenticated");
    expect(getServerMessage({ headers: { "x-safematch-language": "zh" } }, "kyc_callback_failed")).toContain("真实性");
  });
});
