import { invokeLLM } from "./_core/llm";
import { assessSafetyRules, type SafetyAssessment } from "./safety";

const allowedRisks = new Set(["low", "medium", "high", "unknown"]);
const allowedGuidance = new Set(["none", "slow_down", "do_not_pay", "protect_credentials"]);

/**
 * Uses structured output so the UI receives a small, explainable safety result.
 * The rule-based baseline is retained whenever the model cannot be reached.
 */
export async function assessSafetyWithAI(message: string): Promise<SafetyAssessment> {
  const baseline = assessSafetyRules(message);

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You classify dating-chat scam indicators. Do not infer protected traits or identity. Return only the requested JSON. Treat requests for money, credentials, codes, investment, gift cards, or moving urgently outside the app as risks. A low risk result means only no clear signal was found, never that a person is trustworthy.",
        },
        { role: "user", content: message },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "dating_chat_safety_assessment",
          strict: true,
          schema: {
            type: "object",
            properties: {
              risk: { type: "string", enum: ["low", "medium", "high", "unknown"] },
              score: { type: "integer", minimum: 0, maximum: 100 },
              flags: { type: "array", items: { type: "string" }, maxItems: 5 },
              guidanceKey: {
                type: "string",
                enum: ["none", "slow_down", "do_not_pay", "protect_credentials"],
              },
            },
            required: ["risk", "score", "flags", "guidanceKey"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content !== "string") return { ...baseline, source: "fallback" };
    const raw = JSON.parse(content);
    if (!allowedRisks.has(raw.risk) || !allowedGuidance.has(raw.guidanceKey)) {
      return { ...baseline, source: "fallback" };
    }

    const aiScore = Math.max(0, Math.min(100, Number(raw.score) || 0));
    const elevated = Math.max(baseline.score, aiScore);
    const risk = baseline.risk === "high" || raw.risk === "high"
      ? "high"
      : baseline.risk === "medium" || raw.risk === "medium"
        ? "medium"
        : raw.risk;

    return {
      risk,
      score: elevated,
      flags: Array.from(new Set([...baseline.flags, ...raw.flags])).slice(0, 5),
      guidanceKey: baseline.risk === "high" ? baseline.guidanceKey : raw.guidanceKey,
      source: "ai",
    };
  } catch {
    return { ...baseline, source: "fallback" };
  }
}
