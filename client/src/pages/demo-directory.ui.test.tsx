import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { demoProfiles } from "@/data/demoProfiles";

vi.mock("@/components/AppShell", () => ({ AppShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("@/contexts/LanguageContext", () => ({ useI18n: () => ({ language: "en" }) }));

import DemoDirectory from "./DemoDirectory";

describe("DemoDirectory", () => {
  it("keeps exactly 50 fictional profiles without ratings or review fields", () => {
    expect(demoProfiles).toHaveLength(50);
    expect(demoProfiles.every(profile => !Object.hasOwn(profile, "rating") && !Object.hasOwn(profile, "review"))).toBe(true);
  });

  it("labels the directory as a demonstration and allows filtering", () => {
    render(<DemoDirectory />);
    expect(screen.getByText("50 sample profiles for this demonstration")).toBeTruthy();
    expect(screen.getByText(/Every name, biography, and interest is fictional/i)).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("Search by name, work, city, or interest"), { target: { value: "Yuki" } });
    expect(screen.getByText("Yuki, 38")).toBeTruthy();
  });
});
