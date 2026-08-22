import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type AppLanguage = "th" | "en" | "zh";

const copy = {
  th: { home: "หน้าแรก", demo: "ดูตัวอย่าง", discover: "ค้นหาคู่", matches: "คู่ที่แมตช์", safety: "ศูนย์ความปลอดภัย", profile: "โปรไฟล์ของฉัน", login: "เริ่มต้นอย่างปลอดภัย", logout: "ออกจากระบบ", tagline: "เจอคนที่ใช่ โดยไม่ลดมาตรฐานความปลอดภัย", heroTitle: "MATCH WITH\nMORE TRUST.", heroBody: "SafeMatch คือพื้นที่สำหรับเริ่มต้นความสัมพันธ์ที่คุณกำหนดบทบาท ขอบเขต และจังหวะการสื่อสารของตัวเองได้", start: "สร้างโปรไฟล์", explore: "ดูวิธีทำงาน", safeByDesign: "ออกแบบให้ปลอดภัยตั้งแต่ต้น", roles: "บทบาทชัดเจน", rolesText: "เลือกเป็น ผู้เลือก หรือ ผู้ถูกเลือก เพื่อให้การแนะนำคู่เริ่มจากเจตนาที่ตรงกัน", conversations: "คุยให้ชัด", conversationsText: "ตั้งเจตนาและขอบเขตที่สบายใจ ก่อนเริ่มทำความรู้จักกัน", aiGuard: "ตัวช่วยคัดกรองความเสี่ยง", aiGuardText: "ข้อความเสี่ยงจะถูกเตือนให้ทบทวนก่อนส่ง ไม่ใช่คำตัดสินว่าบุคคลใดน่าเชื่อถือ", noData: "ยังไม่มีข้อมูล", language: "ภาษา" },
  en: { home: "Home", demo: "Demo profiles", discover: "Discover", matches: "Matches", safety: "Safety Hub", profile: "My profile", login: "Start safely", logout: "Log out", tagline: "Meet the right person without lowering your safety standards.", heroTitle: "MATCH WITH\nMORE TRUST.", heroBody: "SafeMatch is a space to define your role, boundaries, and pace before you start getting to know someone.", start: "Create profile", explore: "See how it works", safeByDesign: "Safe by design", roles: "Clear roles", rolesText: "Choose Chooser or Chosen so recommendations begin with aligned intent.", conversations: "Clear conversations", conversationsText: "Set your intent and comfort level before you begin a new connection.", aiGuard: "Risk signal helper", aiGuardText: "Potentially risky messages prompt a pause before sending; it never decides whether someone is trustworthy.", noData: "Nothing here yet", language: "Language" },
  zh: { home: "首页", demo: "示例资料", discover: "发现", matches: "配对", safety: "安全中心", profile: "我的资料", login: "安全开始", logout: "退出登录", tagline: "遇见合适的人，不降低安全标准。", heroTitle: "MATCH WITH\nMORE TRUST.", heroBody: "SafeMatch 让你先定义角色、界限和互动节奏，再开始认识新的人。", start: "创建资料", explore: "了解流程", safeByDesign: "安全优先", roles: "角色清晰", rolesText: "选择“选择者”或“被选择者”，让推荐从一致的意图开始。", conversations: "清晰沟通", conversationsText: "开始一段新连接前，先表达你的意图与舒适边界。", aiGuard: "风险提示助手", aiGuardText: "潜在风险消息会在发送前提示你停下来思考；它不会判断任何人是否可信。", noData: "暂无内容", language: "语言" },
} as const;

type CopyKey = keyof (typeof copy)["th"];
type LanguageContextValue = { language: AppLanguage; setLanguage: (language: AppLanguage) => void; t: (key: CopyKey) => string };
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<AppLanguage>("th");
  useEffect(() => { const requested = new URLSearchParams(window.location.search).get("lang"); if (requested === "th" || requested === "en" || requested === "zh") return setLanguage(requested); const saved = window.localStorage.getItem("safematch-language") as AppLanguage | null; if (saved === "th" || saved === "en" || saved === "zh") setLanguage(saved); }, []);
  const value = useMemo(() => ({ language, setLanguage: (next: AppLanguage) => { window.localStorage.setItem("safematch-language", next); setLanguage(next); }, t: (key: CopyKey) => copy[language][key] }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() { const context = useContext(LanguageContext); if (!context) throw new Error("useI18n must be used within LanguageProvider"); return context; }
