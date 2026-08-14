import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  language: "th" as "th" | "en" | "zh",
  auth: { isAuthenticated: false, loading: false, user: null as { id: number; name: string } | null },
  profile: { data: undefined as any, isLoading: false },
  matches: { data: [] as any[], isLoading: false },
  messages: { data: [] as any[], isLoading: false },
  kycConfiguration: { configured: false, providerId: null as string | null },
  kycStatus: { state: "not_started" },
  toastError: vi.fn(),
  sendRisk: false,
  sendMutate: vi.fn(),
  blockMutate: vi.fn(),
  reportMutate: vi.fn(),
  ratingMutate: vi.fn(),
  profileMutate: vi.fn(),
  profileSaveError: false,
  toastSuccess: vi.fn(),
}));

const copy = {
  th: { signInTitle: "พื้นที่ของคุณกำลังรออยู่", chatUnavailable: "ไม่สามารถใช้ห้องแชตได้", emptyChat: "เริ่มคุยอย่างใส่ใจ", roleRequired: "กรุณาเลือกผู้เลือกหรือผู้ถูกเลือก", save: "บันทึกโปรไฟล์", saveSuccess: "บันทึกโปรไฟล์แล้ว", saveError: "ไม่สามารถบันทึกโปรไฟล์ได้ โปรดลองอีกครั้ง", pendingProvider: "รอเลือกผู้ให้บริการ KYC", send: "ส่ง", placeholder: "พิมพ์ข้อความ…", pause: "หยุดก่อนส่ง", block: "บล็อก", report: "รายงาน", reportScam: "รายงานความเสี่ยงหลอกลวง", rate: "ให้คะแนนคู่ที่แมตช์", saveRating: "บันทึกคะแนน" },
  en: { signInTitle: "YOUR SPACE AWAITS", chatUnavailable: "CHAT UNAVAILABLE", emptyChat: "START WITH CARE", roleRequired: "Choose Chooser or Chosen first", save: "SAVE PROFILE", saveSuccess: "Profile saved", saveError: "Could not save your profile. Please try again.", pendingProvider: "WAITING FOR KYC PROVIDER", send: "Send", placeholder: "Write a message…", pause: "PAUSE BEFORE SENDING", block: "Block", report: "Report", reportScam: "Report potential scam", rate: "RATE THIS MATCH", saveRating: "Save rating" },
  zh: { signInTitle: "你的空间在等你", chatUnavailable: "聊天不可用", emptyChat: "谨慎开始对话", roleRequired: "请先选择“选择者”或“被选择者”", save: "保存资料", saveSuccess: "资料已保存", saveError: "无法保存资料，请重试。", pendingProvider: "等待选择 KYC 服务商", send: "发送", placeholder: "输入消息…", pause: "发送前请暂停", block: "屏蔽", report: "举报", reportScam: "举报疑似诈骗", rate: "给这次配对评分", saveRating: "保存评分" },
} as const;

vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: () => state.auth }));
vi.mock("@/contexts/LanguageContext", () => ({
  useI18n: () => ({ language: state.language }),
  useProductText: () => (key: keyof (typeof copy)["th"]) => copy[state.language][key] ?? key,
}));
vi.mock("@/components/AppShell", () => ({ AppShell: ({ children }: { children: unknown }) => children }));
vi.mock("@/components/ProfileAvatar", () => ({ ProfileAvatar: () => null }));
vi.mock("@/components/TrustScoreLocalized", () => ({ TrustScoreLocalized: () => null }));
vi.mock("@/const", () => ({ startLogin: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: (...args: unknown[]) => state.toastSuccess(...args), error: (...args: unknown[]) => state.toastError(...args), message: vi.fn() } }));
vi.mock("wouter", () => ({ Link: ({ children }: { children: unknown }) => children, useRoute: () => [true, { id: "1" }] }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ profile: { mine: { invalidate: vi.fn() } }, matching: { messages: { invalidate: vi.fn() } }, safety: { rating: { summary: { invalidate: vi.fn() } } } }),
    profile: {
      mine: { useQuery: () => state.profile },
      update: { useMutation: (options: { onSuccess: () => void; onError: () => void }) => ({ mutate: (...args: unknown[]) => { state.profileMutate(...args); state.profileSaveError ? options.onError() : options.onSuccess(); }, isPending: false }) },
      verification: { configuration: { useQuery: () => ({ data: state.kycConfiguration }) }, status: { useQuery: () => ({ data: state.kycStatus }) }, start: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) } },
    },
    matching: { list: { useQuery: () => state.matches }, messages: { useQuery: () => state.messages } },
    safety: { rating: { summary: { useQuery: () => ({ data: { average: null, count: 0 } }) }, submit: { useMutation: () => ({ mutate: (...args: unknown[]) => state.ratingMutate(...args), isPending: false }) } }, sendMessage: { useMutation: (options: { onSuccess: (result: unknown) => void }) => ({ mutate: (...args: unknown[]) => { state.sendMutate(...args); options.onSuccess(state.sendRisk ? { needsConfirmation: true, assessment: { risk: "high", guidanceKey: "slow_down" } } : { needsConfirmation: false }); }, isPending: false }) }, report: { useMutation: () => ({ mutate: (...args: unknown[]) => state.reportMutate(...args) }) }, block: { useMutation: () => ({ mutate: (...args: unknown[]) => state.blockMutate(...args) }) } },
  },
}));

import ProfileLocalized from "./ProfileLocalized";
import ChatLocalized from "./ChatLocalized";

beforeEach(() => {
  state.auth = { isAuthenticated: false, loading: false, user: null };
  state.profile = { data: undefined, isLoading: false };
  state.matches = { data: [], isLoading: false };
  state.messages = { data: [], isLoading: false };
  state.kycConfiguration = { configured: false, providerId: null };
  state.kycStatus = { state: "not_started" };
  state.toastError.mockReset();
  state.sendRisk = false;
  state.sendMutate.mockReset();
  state.blockMutate.mockReset();
  state.reportMutate.mockReset();
  state.ratingMutate.mockReset();
  state.profileMutate.mockReset();
  state.toastSuccess.mockReset();
  state.profileSaveError = false;
});
afterEach(cleanup);

describe("Profile and chat localized UI states", () => {
  it.each(["th", "en", "zh"] as const)("renders the profile unauthorized state in %s", language => {
    state.language = language;
    render(<ProfileLocalized />);
    expect(screen.getByText(copy[language].signInTitle)).toBeTruthy();
  });

  it.each(["th", "en", "zh"] as const)("renders the unavailable-chat state in %s", language => {
    state.language = language;
    render(<ChatLocalized />);
    expect(screen.getByText(copy[language].chatUnavailable)).toBeTruthy();
  });

  it("renders loading before profile identity resolves", () => {
    state.auth = { isAuthenticated: false, loading: true, user: null };
    const { container } = render(<ProfileLocalized />);
    expect(container.querySelector(".animate-spin")).toBeTruthy();
  });

  it.each(["th", "en", "zh"] as const)("renders the editable new-profile state and KYC unavailable state in %s", language => {
    state.language = language;
    state.auth = { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } };
    state.profile = { data: { userId: 1, displayName: "Tester", age: null, gender: null, city: null, bio: null, memberRole: null, languages: ["th"], interests: [], photoUrl: null, consentSafetyScan: false, identityStatus: "unverified" }, isLoading: false };
    render(<ProfileLocalized />);
    expect(screen.getByRole("button", { name: copy[language].save })).toBeTruthy();
  });

  it.each(["th", "en", "zh"] as const)("renders the empty conversation state in %s", language => {
    state.language = language;
    state.auth = { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } };
    state.matches = { data: [{ id: 1, peer: { userId: 2, displayName: "Peer", photoUrl: null, identityStatus: "verified" } }], isLoading: false };
    render(<ChatLocalized />);
    expect(screen.getByText(copy[language].emptyChat)).toBeTruthy();
  });

  it.each(["th", "en", "zh"] as const)("renders chat loading while match data resolves in %s", language => {
    state.language = language;
    state.auth = { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } };
    state.matches = { data: undefined as any, isLoading: true };
    const { container } = render(<ChatLocalized />);
    expect(container.querySelector(".animate-spin")).toBeTruthy();
  });

  it.each(["th", "en", "zh"] as const)("shows localized validation feedback while saving a profile in %s", language => {
    state.language = language;
    state.auth = { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } };
    state.profile = { data: { userId: 1, displayName: "Tester", age: null, gender: null, city: null, bio: null, memberRole: null, languages: ["th"], interests: [], photoUrl: null, consentSafetyScan: false, identityStatus: "unverified" }, isLoading: false };
    render(<ProfileLocalized />);
    fireEvent.click(screen.getByRole("button", { name: copy[language].save }));
    expect(state.toastError).toHaveBeenCalledWith(copy[language].roleRequired);
  });

  it.each(["th", "en", "zh"] as const)("saves a complete profile and identifies unavailable KYC in %s", language => {
    state.language = language;
    state.auth = { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } };
    state.profile = { data: { userId: 1, displayName: "Tester", age: 25, gender: "female", city: "Bangkok", bio: "Hello", memberRole: "chooser", languages: ["th"], interests: [], photoUrl: null, consentSafetyScan: false, identityStatus: "unverified" }, isLoading: false };
    render(<ProfileLocalized />);
    fireEvent.click(screen.getByRole("button", { name: copy[language].save }));
    expect(state.profileMutate).toHaveBeenCalled();
    expect(state.toastSuccess).toHaveBeenCalledWith(copy[language].saveSuccess);
    expect((screen.getByRole("button", { name: copy[language].pendingProvider }) as HTMLButtonElement).disabled).toBe(true);
  });

  it.each(["th", "en", "zh"] as const)("shows localized profile-save failure in %s", language => {
    state.language = language;
    state.profileSaveError = true;
    state.auth = { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } };
    state.profile = { data: { userId: 1, displayName: "Tester", age: 25, gender: "female", city: "Bangkok", bio: "Hello", memberRole: "chooser", languages: ["th"], interests: [], photoUrl: null, consentSafetyScan: false, identityStatus: "unverified" }, isLoading: false };
    render(<ProfileLocalized />);
    fireEvent.click(screen.getByRole("button", { name: copy[language].save }));
    expect(state.toastError).toHaveBeenCalledWith(copy[language].saveError);
  });

  it.each(["th", "en", "zh"] as const)("requires confirmation before sending a high-risk chat message in %s", language => {
    state.language = language;
    state.auth = { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } };
    state.matches = { data: [{ id: 1, peer: { userId: 2, displayName: "Peer", photoUrl: null, identityStatus: "verified" } }], isLoading: false };
    state.sendRisk = true;
    render(<ChatLocalized />);
    fireEvent.change(screen.getByPlaceholderText(copy[language].placeholder), { target: { value: "Please send me money" } });
    fireEvent.click(screen.getByRole("button", { name: copy[language].send }));
    expect(screen.getByText(copy[language].pause)).toBeTruthy();
  });

  it.each(["th", "en", "zh"] as const)("sends a normal message and blocks a member through localized controls in %s", language => {
    state.language = language;
    state.auth = { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } };
    state.matches = { data: [{ id: 1, peer: { userId: 2, displayName: "Peer", photoUrl: null, identityStatus: "verified" } }], isLoading: false };
    render(<ChatLocalized />);
    fireEvent.change(screen.getByPlaceholderText(copy[language].placeholder), { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("button", { name: copy[language].send }));
    expect(state.sendMutate).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: copy[language].block }));
    expect(state.blockMutate).toHaveBeenCalledWith({ targetUserId: 2 });
  });

  it.each(["th", "en", "zh"] as const)("submits a rating and a scam report through localized controls in %s", language => {
    state.language = language;
    state.auth = { isAuthenticated: true, loading: false, user: { id: 1, name: "Tester" } };
    state.matches = { data: [{ id: 1, peer: { userId: 2, displayName: "Peer", photoUrl: null, identityStatus: "verified" } }], isLoading: false };
    render(<ChatLocalized />);
    fireEvent.click(screen.getByRole("button", { name: `${copy[language].rate} 4` }));
    fireEvent.click(screen.getByRole("button", { name: copy[language].saveRating }));
    expect(state.ratingMutate).toHaveBeenCalledWith({ matchId: 1, targetUserId: 2, rating: 4 });
    fireEvent.click(screen.getByRole("button", { name: copy[language].report }));
    fireEvent.click(screen.getByRole("button", { name: copy[language].reportScam }));
    expect(state.reportMutate).toHaveBeenCalledWith({ targetUserId: 2, category: "scam" });
  });
});
