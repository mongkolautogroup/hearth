export type SafetyRisk = "low" | "medium" | "high" | "unknown";

export type SafetyAssessment = {
  risk: SafetyRisk;
  score: number;
  flags: string[];
  guidanceKey: "none" | "slow_down" | "do_not_pay" | "protect_credentials";
  source: "rules" | "ai" | "fallback";
};

const highRiskPatterns = [
  /โอนเงิน|ยืมเงิน|ค่าธรรมเนียม|ลงทุน|คริปโต|บัญชีม้า/i,
  /เลขบัตร|รหัส otp|รหัสผ่าน|ข้อมูลธนาคาร/i,
  /wire transfer|gift card|crypto|investment|bank account|verification code|password/i,
  /转账|借钱|手续费|投资|加密货币|银行卡|验证码|密码/i,
];

const mediumRiskPatterns = [
  /ย้ายไปคุยนอกแอป|แอดไลน์|ส่งลิงก์|คลิกลิงก์/i,
  /move.*outside|whatsapp|telegram|click.*link|private.*chat/i,
  /转到.*应用外|加微信|点击链接|私聊/i,
];

/** A deterministic baseline that never claims content is safe. */
export function assessSafetyRules(text: string): SafetyAssessment {
  const normalized = text.trim();
  const highMatches = highRiskPatterns.filter(pattern => pattern.test(normalized)).length;
  const mediumMatches = mediumRiskPatterns.filter(pattern => pattern.test(normalized)).length;

  if (highMatches > 0) {
    return {
      risk: "high",
      score: Math.min(100, 72 + highMatches * 10),
      flags: ["financial_or_credential_request"],
      guidanceKey: /รหัส|otp|password|验证码|密码/i.test(normalized)
        ? "protect_credentials"
        : "do_not_pay",
      source: "rules",
    };
  }

  if (mediumMatches > 0) {
    return {
      risk: "medium",
      score: Math.min(65, 38 + mediumMatches * 12),
      flags: ["off_platform_or_link_request"],
      guidanceKey: "slow_down",
      source: "rules",
    };
  }

  return {
    risk: "low",
    score: 8,
    flags: [],
    guidanceKey: "none",
    source: "rules",
  };
}
