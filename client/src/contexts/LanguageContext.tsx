import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type AppLanguage = "th" | "en" | "zh";

const copy = {
  th: {
    home: "หน้าแรก",
    discover: "ค้นหาคู่",
    matches: "คู่ที่แมตช์",
    safety: "ศูนย์ความปลอดภัย",
    profile: "โปรไฟล์ของฉัน",
    login: "เริ่มต้นอย่างปลอดภัย",
    logout: "ออกจากระบบ",
    tagline: "เจอคนที่ใช่ โดยไม่ลดมาตรฐานความปลอดภัย",
    heroTitle: "MATCH WITH\nMORE TRUST.",
    heroBody: "SafeMatch คือพื้นที่สำหรับการเริ่มต้นความสัมพันธ์ที่ให้คุณกำหนดบทบาท ยืนยันตัวตน และสนทนาอย่างมีเครื่องมือช่วยสังเกตความเสี่ยง",
    start: "สร้างโปรไฟล์",
    explore: "ดูวิธีทำงาน",
    safeByDesign: "ออกแบบให้ปลอดภัยตั้งแต่ต้น",
    roles: "บทบาทชัดเจน",
    rolesText: "เลือกเป็น ผู้เลือก หรือ ผู้ถูกเลือก เพื่อให้การแนะนำคู่เริ่มจากเจตนาที่ตรงกัน",
    verification: "ยืนยันตัวตน",
    verificationText: "ขั้นตอนยืนยันต้องอาศัยความยินยอม และแสดงสถานะอย่างโปร่งใส",
    aiGuard: "ตัวช่วยคัดกรองความเสี่ยง",
    aiGuardText: "ข้อความเสี่ยงจะถูกเตือนให้ทบทวนก่อนส่ง ไม่ใช่คำตัดสินว่าบุคคลใดน่าเชื่อถือ",
    noData: "ยังไม่มีข้อมูล",
    language: "ภาษา",
  },
  en: {
    home: "Home",
    discover: "Discover",
    matches: "Matches",
    safety: "Safety Hub",
    profile: "My profile",
    login: "Start safely",
    logout: "Log out",
    tagline: "Meet the right person without lowering your safety standards.",
    heroTitle: "MATCH WITH\nMORE TRUST.",
    heroBody: "SafeMatch is a space to define your role, verify your identity, and chat with tools that help you notice risk signals.",
    start: "Create profile",
    explore: "See how it works",
    safeByDesign: "Safe by design",
    roles: "Clear roles",
    rolesText: "Choose Chooser or Chosen so recommendations begin with aligned intent.",
    verification: "Identity verification",
    verificationText: "Verification requires consent and exposes its status transparently.",
    aiGuard: "Risk signal helper",
    aiGuardText: "Potentially risky messages prompt a pause before sending; it never decides whether someone is trustworthy.",
    noData: "Nothing here yet",
    language: "Language",
  },
  zh: {
    home: "首页",
    discover: "发现",
    matches: "配对",
    safety: "安全中心",
    profile: "我的资料",
    login: "安全开始",
    logout: "退出登录",
    tagline: "遇见合适的人，不降低安全标准。",
    heroTitle: "MATCH WITH\nMORE TRUST.",
    heroBody: "SafeMatch 让你定义角色、完成身份验证，并借助工具识别聊天中的风险信号。",
    start: "创建资料",
    explore: "了解流程",
    safeByDesign: "安全优先",
    roles: "角色清晰",
    rolesText: "选择“选择者”或“被选择者”，让推荐从一致的意图开始。",
    verification: "身份验证",
    verificationText: "验证需要用户授权，并会透明显示状态。",
    aiGuard: "风险提示助手",
    aiGuardText: "潜在风险消息会在发送前提示你停下来思考；它不会判断任何人是否可信。",
    noData: "暂无内容",
    language: "语言",
  },
} as const;

type CopyKey = keyof (typeof copy)["th"];
type LanguageContextValue = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  t: (key: CopyKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<AppLanguage>("th");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("lang");
    if (requested === "th" || requested === "en" || requested === "zh") {
      setLanguage(requested);
      return;
    }
    const saved = window.localStorage.getItem("safematch-language") as AppLanguage | null;
    if (saved === "th" || saved === "en" || saved === "zh") setLanguage(saved);
  }, []);

  const value = useMemo(
    () => ({
      language,
      setLanguage: (next: AppLanguage) => {
        window.localStorage.setItem("safematch-language", next);
        setLanguage(next);
      },
      t: (key: CopyKey) => copy[language][key],
    }),
    [language]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useI18n must be used within LanguageProvider");
  return context;
}

export const productCopy = {
  th: {
    profileEyebrow: "สตูดิโอโปรไฟล์", profileTitle: "ชัดเจนในแบบของคุณ", profileIntro: "เลือกสิ่งที่คุณสบายใจจะแชร์ แล้วกำหนดบทบาทให้ระบบเริ่มแนะนำคนที่มีเจตนาสอดคล้องกัน",
    basic: "ข้อมูลพื้นฐาน", photoUrl: "ลิงก์รูปโปรไฟล์", name: "ชื่อที่แสดง", age: "อายุ", gender: "เพศ", city: "เมือง", bio: "แนะนำตัว", role: "บทบาทของคุณ", chooser: "ผู้เลือก", chosen: "ผู้ถูกเลือก", chooserDescription: "อยากเริ่มเลือกและค้นหาคนที่เข้ากัน", chosenDescription: "อยากให้คนที่มีเจตนาสอดคล้องกันมาพบคุณ",
    languages: "ภาษา", interests: "ความสนใจ", safetyConsent: "ยินยอมให้ระบบวิเคราะห์ข้อความของฉันเพื่อเตือนความเสี่ยง", safetyConsentHelp: "คำเตือนเป็นสัญญาณประกอบ ไม่ใช่คำตัดสินว่าบุคคลใดน่าเชื่อถือ", save: "บันทึกโปรไฟล์", clear: "ล้างแบบฟอร์ม", signInTitle: "พื้นที่ของคุณกำลังรออยู่", signInBody: "เข้าสู่ระบบเพื่อสร้างโปรไฟล์ กำหนดบทบาท และจัดการการยืนยันตัวตน", signIn: "เข้าสู่ระบบ",
    trust: "ภาพรวมความน่าเชื่อถือ", verification: "การยืนยันตัวตน", kycProviderOff: "ยังไม่ได้เลือกผู้ให้บริการ KYC", kycProviderOn: "พร้อมเชื่อมต่อกับผู้ให้บริการ", kycHelp: "เซลฟี่และบัตรประชาชนจะถูกตรวจผ่านหน้าของผู้ให้บริการภายนอก SafeMatch เก็บเฉพาะสถานะและรหัสอ้างอิง", startVerification: "เริ่มยืนยันกับผู้ให้บริการ", verificationPending: "รอตรวจสอบ", verificationVerified: "ยืนยันแล้ว", verificationNotStarted: "ยังไม่เริ่ม", saveSuccess: "บันทึกโปรไฟล์แล้ว", saveError: "ไม่สามารถบันทึกโปรไฟล์ได้ โปรดลองอีกครั้ง", roleRequired: "กรุณาเลือกผู้เลือกหรือผู้ถูกเลือก", ageRequired: "ผู้ใช้ต้องมีอายุอย่างน้อย 18 ปี", pendingProvider: "รอเลือกผู้ให้บริการ KYC",
  },
  en: {
    profileEyebrow: "PROFILE STUDIO", profileTitle: "MAKE IT CLEAR.", profileIntro: "Share what feels comfortable, then define your role so recommendations begin with aligned intent.",
    basic: "YOUR PROFILE", photoUrl: "PROFILE PHOTO URL", name: "DISPLAY NAME", age: "AGE", gender: "GENDER", city: "CITY", bio: "ABOUT YOU", role: "YOUR ROLE", chooser: "CHOOSER", chosen: "CHOSEN", chooserDescription: "I want to start choosing and discovering compatible people.", chosenDescription: "I want people with compatible intent to discover me.",
    languages: "LANGUAGES", interests: "INTERESTS", safetyConsent: "Allow a safety helper to analyze my messages for risk signals", safetyConsentHelp: "Warnings are context signals, not a judgment that any person is trustworthy.", save: "SAVE PROFILE", clear: "CLEAR FORM", signInTitle: "YOUR SPACE AWAITS", signInBody: "Sign in to create your profile, set a role, and manage identity verification.", signIn: "SIGN IN",
    trust: "TRUST SNAPSHOT", verification: "IDENTITY CHECK", kycProviderOff: "NO KYC PROVIDER SELECTED", kycProviderOn: "READY WITH PROVIDER", kycHelp: "Selfie and ID checks take place in the external provider's secure experience. SafeMatch stores only status and an opaque reference.", startVerification: "VERIFY WITH PROVIDER", verificationPending: "PENDING REVIEW", verificationVerified: "VERIFIED", verificationNotStarted: "NOT STARTED", saveSuccess: "Profile saved", saveError: "Could not save your profile. Please try again.", roleRequired: "Choose Chooser or Chosen first", ageRequired: "Members must be at least 18", pendingProvider: "WAITING FOR KYC PROVIDER",
  },
  zh: {
    profileEyebrow: "个人资料工作室", profileTitle: "清晰表达自己。", profileIntro: "分享让你感到舒适的信息，并选择角色，让推荐从一致的意图开始。",
    basic: "你的资料", photoUrl: "头像链接", name: "显示名称", age: "年龄", gender: "性别", city: "城市", bio: "自我介绍", role: "你的角色", chooser: "选择者", chosen: "被选择者", chooserDescription: "我想主动选择并发现合适的人。", chosenDescription: "我希望被意图相符的人发现。",
    languages: "语言", interests: "兴趣", safetyConsent: "允许安全助手分析我的消息以提示风险信号", safetyConsentHelp: "提示仅供参考，不代表系统认定任何人可信。", save: "保存资料", clear: "清除表单", signInTitle: "你的空间在等你", signInBody: "登录以创建资料、设置角色并管理身份验证。", signIn: "登录",
    trust: "信任概览", verification: "身份验证", kycProviderOff: "尚未选择 KYC 服务商", kycProviderOn: "已准备连接服务商", kycHelp: "自拍和证件将在外部服务商的安全页面完成验证。SafeMatch 仅保存状态与不可读的引用编号。", startVerification: "前往服务商验证", verificationPending: "等待审核", verificationVerified: "已验证", verificationNotStarted: "尚未开始", saveSuccess: "资料已保存", saveError: "无法保存资料，请重试。", roleRequired: "请先选择“选择者”或“被选择者”", ageRequired: "用户必须年满 18 岁", pendingProvider: "等待选择 KYC 服务商",
  },
} as const;

export function useProductText() {
  const { language } = useI18n();
  return (key: keyof (typeof productCopy)["th"]) => productCopy[language][key];
}
