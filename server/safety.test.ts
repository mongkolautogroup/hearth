import { describe, expect, it } from "vitest";
import { assessSafetyRules } from "./safety";

describe("assessSafetyRules", () => {
  it("flags requests for money as high risk", () => {
    const assessment = assessSafetyRules("เราเจอกันไม่ได้ ช่วยโอนเงินค่าตั๋วให้หน่อยได้ไหม");
    expect(assessment.risk).toBe("high");
    expect(assessment.guidanceKey).toBe("do_not_pay");
  });

  it("flags credential requests as high risk", () => {
    const assessment = assessSafetyRules("Send me your OTP verification code.");
    expect(assessment.risk).toBe("high");
    expect(assessment.guidanceKey).toBe("protect_credentials");
  });

  it("marks off-platform urgency as medium risk", () => {
    const assessment = assessSafetyRules("แอดไลน์แล้วคุยนอกแอปกันนะ");
    expect(assessment.risk).toBe("medium");
  });
});

