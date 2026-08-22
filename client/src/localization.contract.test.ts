import { describe, expect, it } from "vitest";
import { trustScoreCopy } from "./components/TrustScoreLocalized";
import { chatCopy } from "./pages/ChatLocalized";

const languages = ["th", "en", "zh"] as const;

function expectCompleteDictionary(dictionary: Record<(typeof languages)[number], Record<string, string>>) {
  const [first, ...rest] = languages;
  const keys = Object.keys(dictionary[first]);
  for (const language of rest) expect(Object.keys(dictionary[language]).sort()).toEqual(keys.sort());
  for (const language of languages) for (const key of keys) expect(dictionary[language][key].trim().length).toBeGreaterThan(0);
}

describe("trial chat localization contract", () => {
  it("contains complete trust and chat copy for Thai, English, and Chinese", () => {
    expectCompleteDictionary(trustScoreCopy);
    expectCompleteDictionary(chatCopy);
  });

  it("covers unauthorized, empty-chat, validation, and interaction copy in each language", () => {
    for (const language of languages) {
      expect(chatCopy[language].unavailable).toBeTruthy();
      expect(chatCopy[language].intro).toBeTruthy();
      expect(chatCopy[language].sendAnyway).toBeTruthy();
    }
  });

  it("keeps the visible trial trust and chat copy free of KYC terminology", () => {
    const visibleCopy = [...languages.flatMap(language => Object.values(trustScoreCopy[language])), ...languages.flatMap(language => Object.values(chatCopy[language]))].join(" ");
    expect(visibleCopy).not.toMatch(/\bKYC\b|identity verification|verified identity|ยืนยันตัวตน/i);
  });
});
