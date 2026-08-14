import { describe, expect, it } from "vitest";
import { productCopy } from "./contexts/LanguageContext";
import { trustScoreCopy } from "./components/TrustScoreLocalized";
import { chatCopy } from "./pages/ChatLocalized";

const languages = ["th", "en", "zh"] as const;

function expectCompleteDictionary(dictionary: Record<(typeof languages)[number], Record<string, string>>) {
  const [first, ...rest] = languages;
  const keys = Object.keys(dictionary[first]);
  for (const language of rest) expect(Object.keys(dictionary[language]).sort()).toEqual(keys.sort());
  for (const language of languages) for (const key of keys) expect(dictionary[language][key].trim().length).toBeGreaterThan(0);
}

describe("profile and chat localization contract", () => {
  it("contains complete product, trust, and chat copy for Thai, English, and Chinese", () => {
    expectCompleteDictionary(productCopy);
    expectCompleteDictionary(trustScoreCopy);
    expectCompleteDictionary(chatCopy);
  });

  it("covers unauthorized, empty-chat, validation, and interaction copy in each language", () => {
    for (const language of languages) {
      expect(productCopy[language].signIn).toBeTruthy();
      expect(productCopy[language].roleRequired).toBeTruthy();
      expect(productCopy[language].saveError).toBeTruthy();
      expect(chatCopy[language].unavailable).toBeTruthy();
      expect(chatCopy[language].intro).toBeTruthy();
      expect(chatCopy[language].sendAnyway).toBeTruthy();
    }
  });
});
