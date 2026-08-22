import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const state = vi.hoisted(() => ({
  language: "th" as "th" | "en" | "zh",
  auth: { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } },
  onboarding: { completed: false, profile: { displayName: "Tester", age: null, gender: null, city: null, memberRole: null, relationshipIntent: null, privacyDiscoverable: true, consentSafetyScan: false } } as any,
  plans: [] as any[],
  onboardingMutate: vi.fn(),
  createPlanMutate: vi.fn(),
  updatePlanMutate: vi.fn(),
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => state.auth }));
vi.mock("@/contexts/LanguageContext", () => ({ useI18n: () => ({ language: state.language }) }));
vi.mock("@/components/AppShell", () => ({ AppShell: ({ children }: { children: unknown }) => children }));
vi.mock("wouter", () => ({ useLocation: () => ["/", state.navigate] }));
vi.mock("sonner", () => ({ toast: { error: (...args: unknown[]) => state.toastError(...args), success: (...args: unknown[]) => state.toastSuccess(...args) } }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ profile: { onboarding: { state: { invalidate: vi.fn() } }, mine: { invalidate: vi.fn() } }, safety: { datePlan: { list: { invalidate: vi.fn() } } } }),
    profile: { onboarding: { state: { useQuery: () => ({ data: state.onboarding }) }, complete: { useMutation: (options: { onSuccess: () => void }) => ({ mutate: (...args: unknown[]) => { state.onboardingMutate(...args); options.onSuccess(); }, isPending: false }) } } },
    safety: { datePlan: { list: { useQuery: () => ({ data: state.plans, isLoading: false }) }, create: { useMutation: (options: { onSuccess: () => void }) => ({ mutate: (...args: unknown[]) => { state.createPlanMutate(...args); options.onSuccess(); }, isPending: false }) }, updateStatus: { useMutation: () => ({ mutate: (...args: unknown[]) => state.updatePlanMutate(...args), isPending: false }) } } },
  },
}));

import Onboarding from "./Onboarding";
import SafetyV1 from "./SafetyV1";

const labels = {
  th: { name: "ชื่อที่แสดง", age: "อายุ", gender: "เพศ", city: "เมือง", save: "เริ่มค้นหาคู่อย่างปลอดภัย", heading: "ตั้งใจให้ชัด", trusted: "แผนติดต่อคนที่ไว้ใจ", time: "วันและเวลา", venue: "พื้นที่นัดพบ (ไม่ต้องใส่ที่อยู่ละเอียด)", contact: "ชื่อ contact ที่ไว้ใจ", phone: "เบอร์โทร contact", savePlan: "บันทึก date plan", checkIn: "เช็กอิน", complete: "สิ้นสุดแผน" },
  en: { name: "Display name", age: "Age", gender: "Gender", city: "City", save: "START DISCOVERING SAFELY", heading: "SET YOUR INTENT.", trusted: "TRUSTED CONTACT PLAN", time: "DATE AND TIME", venue: "MEETING AREA (NO PRECISE ADDRESS)", contact: "TRUSTED CONTACT NAME", phone: "TRUSTED CONTACT PHONE", savePlan: "SAVE DATE PLAN", checkIn: "CHECK IN", complete: "COMPLETE" },
  zh: { name: "显示名称", age: "年龄", gender: "性别", city: "城市", save: "安全开始发现", heading: "明确意图。", trusted: "可信联系人计划", time: "日期和时间", venue: "见面区域（无需精确地址）", contact: "可信联系人姓名", phone: "可信联系人电话", savePlan: "保存约会计划", checkIn: "报到", complete: "完成" },
} as const;

beforeEach(() => {
  state.auth = { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } };
  state.onboarding = { completed: false, profile: { displayName: "Tester", age: null, gender: null, city: null, memberRole: null, relationshipIntent: null, privacyDiscoverable: true, consentSafetyScan: false } };
  state.plans = []; state.onboardingMutate.mockReset(); state.createPlanMutate.mockReset(); state.updatePlanMutate.mockReset(); state.toastError.mockReset(); state.toastSuccess.mockReset(); state.navigate.mockReset();
});
afterEach(cleanup);

describe("Version 1.0 member UI", () => {
  it.each(["th", "en", "zh"] as const)("renders onboarding in %s and validates missing required data", language => {
    state.language = language;
    render(<Onboarding />);
    expect(screen.queryAllByText((_content, element) => Boolean(element?.textContent?.includes(labels[language].heading))).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: labels[language].save }));
    expect(state.toastError).toHaveBeenCalled();
  });

  it.each(["th", "en", "zh"] as const)("submits complete onboarding data in %s", language => {
    state.language = language;
    render(<Onboarding />);
    fireEvent.change(screen.getByLabelText(labels[language].name), { target: { value: "Nira" } });
    fireEvent.change(screen.getByLabelText(labels[language].age), { target: { value: "26" } });
    fireEvent.change(screen.getByLabelText(labels[language].gender), { target: { value: "woman" } });
    fireEvent.change(screen.getByLabelText(labels[language].city), { target: { value: "Bangkok" } });
    fireEvent.click(screen.getByRole("button", { name: labels[language].save }));
    expect(state.onboardingMutate).toHaveBeenCalledWith(expect.objectContaining({ displayName: "Nira", age: 26, memberRole: "chooser" }));
    expect(state.navigate).toHaveBeenCalledWith("/discover");
  });

  it.each(["th", "en", "zh"] as const)("gates Safety Hub until onboarding is complete in %s", language => {
    state.language = language;
    render(<SafetyV1 />);
    expect(screen.getByRole("button")).toBeTruthy();
    fireEvent.click(screen.getByRole("button"));
    expect(state.navigate).toHaveBeenCalledWith("/onboarding");
  });

  it.each(["th", "en", "zh"] as const)("validates incomplete date-plan data in %s", language => {
    state.onboarding = { completed: true, profile: { userId: 1 } };
    state.language = language;
    render(<SafetyV1 />);
    expect(screen.getByText(labels[language].trusted)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: labels[language].savePlan }));
    expect(state.toastError).toHaveBeenCalled();
    expect(state.createPlanMutate).not.toHaveBeenCalled();
  });

  it.each(["th", "en", "zh"] as const)("creates a private date plan after onboarding in %s", language => {
    state.onboarding = { completed: true, profile: { userId: 1 } };
    state.language = language;
    render(<SafetyV1 />);
    fireEvent.change(screen.getByLabelText(labels[language].time), { target: { value: "2026-09-12T18:00" } });
    fireEvent.change(screen.getByLabelText(labels[language].venue), { target: { value: "อโศก" } });
    fireEvent.change(screen.getByLabelText(labels[language].contact), { target: { value: "May" } });
    fireEvent.change(screen.getByLabelText(labels[language].phone), { target: { value: "0812345678" } });
    fireEvent.click(screen.getByRole("button", { name: labels[language].savePlan }));
    expect(state.createPlanMutate).toHaveBeenCalledWith(expect.objectContaining({ venueArea: "อโศก", trustedContactName: "May" }));
  });

  it.each(["th", "en", "zh"] as const)("updates a planned date to checked-in in %s", language => {
    state.language = language;
    state.onboarding = { completed: true, profile: { userId: 1 } };
    state.plans = [{ id: 4, plannedAt: new Date("2026-09-12T18:00:00.000Z"), venueArea: "อโศก", trustedContactName: "May", status: "planned" }];
    render(<SafetyV1 />);
    expect(screen.getByText("อโศก")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: labels[language].checkIn }));
    expect(state.updatePlanMutate).toHaveBeenCalledWith({ id: 4, status: "checked_in" });
  });

  it.each(["th", "en", "zh"] as const)("updates a checked-in date to complete in %s", language => {
    state.language = language;
    state.onboarding = { completed: true, profile: { userId: 1 } };
    state.plans = [{ id: 5, plannedAt: new Date("2026-09-12T18:00:00.000Z"), venueArea: "อโศก", trustedContactName: "May", status: "checked_in" }];
    render(<SafetyV1 />);
    fireEvent.click(screen.getByRole("button", { name: labels[language].complete }));
    expect(state.updatePlanMutate).toHaveBeenCalledWith({ id: 5, status: "complete" });
  });
});
