import { useI18n } from "@/contexts/LanguageContext";
import { Info, ShieldCheck, Star } from "lucide-react";

export const trustScoreCopy = {
  th: { ready: "โปรไฟล์พร้อมใช้งาน", inProgress: "กำลังตั้งค่าโปรไฟล์", snapshot: "ภาพรวมการเชื่อมต่อ", help: "สัญญาณประกอบการตัดสินใจที่อธิบายได้", rating: "คะแนน", noRating: "ยังไม่มีคะแนนจากคู่ที่แมตช์", note: "คะแนนและสถานะไม่ใช่การรับรองความปลอดภัย โปรดใช้วิจารณญาณและรายงานพฤติกรรมที่ทำให้รู้สึกไม่ปลอดภัยเสมอ" },
  en: { ready: "Profile ready", inProgress: "Profile in progress", snapshot: "Connection snapshot", help: "Explainable signals to support your choices", rating: "Rating", noRating: "No rating from a matched member yet", note: "Ratings and status are not safety guarantees. Use your judgment and report behaviour that makes you feel unsafe." },
  zh: { ready: "资料已准备好", inProgress: "正在完善资料", snapshot: "连接概览", help: "帮助你做决定的可解释信号", rating: "评分", noRating: "暂未收到配对成员的评分", note: "评分和状态不构成安全保证。请保持判断，并举报让你感到不安全的行为。" },
} as const;

export function TrustScoreLocalized({ ready, average, count, compact = false }: { ready?: boolean; average?: number | null; count?: number; compact?: boolean }) {
  const { language } = useI18n(); const t = trustScoreCopy[language];
  if (compact) return <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-black bg-white px-2.5 py-1 text-xs font-bold shadow-[2px_2px_0_#111]">{ready ? <ShieldCheck className="size-3.5 text-[#147A5A]" /> : <Info className="size-3.5" />}<span>{ready ? t.ready : t.inProgress}</span>{average ? <><span className="text-black/30">·</span><Star className="size-3.5 fill-[#F9DD70] text-black" />{average.toFixed(1)}</> : null}</div>;
  return <section className="rounded-[22px] border-2 border-black bg-[#FFF7C8] p-4 shadow-[4px_4px_0_#111]"><div className="flex items-start justify-between gap-3"><div><p className="font-display text-xs font-black uppercase tracking-[0.12em]">{t.snapshot}</p><p className="mt-1 text-sm font-medium text-black/70">{t.help}</p></div>{ready ? <ShieldCheck className="size-7 text-[#147A5A]" /> : <Info className="size-7" />}</div><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full border border-black bg-white px-2.5 py-1 text-xs font-bold">{ready ? t.ready : t.inProgress}</span><span className="rounded-full border border-black bg-white px-2.5 py-1 text-xs font-bold">{average ? `${t.rating} ${average.toFixed(1)}/5 · ${count ?? 0}` : t.noRating}</span></div><p className="mt-3 text-xs leading-5 text-black/70">{t.note}</p></section>;
}
