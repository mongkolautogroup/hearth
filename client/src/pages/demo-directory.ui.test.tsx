import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { demoProfiles } from "@/data/demoProfiles";

const i18nState = vi.hoisted(() => ({ language: "en" as "th" | "en" | "zh" }));

vi.mock("@/components/AppShell", () => ({ AppShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("@/contexts/LanguageContext", () => ({ useI18n: () => ({ language: i18nState.language }) }));

import DemoDirectory from "./DemoDirectory";

afterEach(() => { cleanup(); i18nState.language = "en"; });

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

  it("combines role, age, city, and relationship-intention filters then clears them", () => {
    render(<DemoDirectory />);
    fireEvent.click(screen.getByRole("button", { name: "Chooser" }));
    fireEvent.change(screen.getByLabelText("Age range"), { target: { value: "30-34" } });
    fireEvent.change(screen.getByLabelText("City"), { target: { value: "Chiang Mai" } });
    fireEvent.change(screen.getByLabelText("Relationship intention"), { target: { value: "New connection" } });
    expect(screen.getByText("ภูมิ, 34")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect((screen.getByLabelText("Age range") as HTMLSelectElement).value).toBe("all");
    expect((screen.getByLabelText("City") as HTMLSelectElement).value).toBe("all");
  });

  it("localizes detailed filter labels and keeps their controls selectable in Thai and Chinese", () => {
    i18nState.language = "th";
    const thai = render(<DemoDirectory />);
    expect(screen.getByLabelText("ช่วงอายุ")).toBeTruthy();
    expect(screen.getByLabelText("เมือง")).toBeTruthy();
    expect(screen.getByLabelText("เจตนาความสัมพันธ์")).toBeTruthy();
    thai.unmount();

    i18nState.language = "zh";
    render(<DemoDirectory />);
    const ageSelect = screen.getByLabelText("年龄范围") as HTMLSelectElement;
    fireEvent.change(ageSelect, { target: { value: "40-45" } });
    expect(ageSelect.value).toBe("40-45");
    expect(screen.getByLabelText("城市")).toBeTruthy();
    expect(screen.getByLabelText("关系意图")).toBeTruthy();
  });
});
