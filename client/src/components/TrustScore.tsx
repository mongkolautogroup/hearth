import { Info, ShieldCheck, Star } from "lucide-react";

export function TrustScore({ ready, average, count, compact = false }: { ready?: boolean; average?: number | null; count?: number; compact?: boolean }) {
  if (compact) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-black bg-white px-2.5 py-1 text-xs font-bold shadow-[2px_2px_0_#111]">
        {ready ? <ShieldCheck className="size-3.5 text-[#147A5A]" /> : <Info className="size-3.5" />}
        <span>{ready ? "Profile ready" : "Profile in progress"}</span>
        {average ? <><span className="text-black/30">·</span><Star className="size-3.5 fill-[#F9DD70] text-black" />{average.toFixed(1)}</> : null}
      </div>
    );
  }
  return (
    <section className="rounded-[22px] border-2 border-black bg-[#FFF7C8] p-4 shadow-[4px_4px_0_#111]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-xs font-black uppercase tracking-[0.12em]">Connection snapshot</p>
          <p className="mt-1 text-sm font-medium text-black/70">แสดงสัญญาณความปลอดภัยแบบอธิบายได้</p>
        </div>
        {ready ? <ShieldCheck className="size-7 text-[#147A5A]" /> : <Info className="size-7" />}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="rounded-full border border-black bg-white px-2.5 py-1 text-xs font-bold">{ready ? "โปรไฟล์พร้อมใช้งาน" : "กำลังตั้งค่าโปรไฟล์"}</span>
        <span className="rounded-full border border-black bg-white px-2.5 py-1 text-xs font-bold">
          {average ? `คะแนน ${average.toFixed(1)}/5 จาก ${count ?? 0} ครั้ง` : "ยังไม่มีคะแนนจากคู่ที่แมตช์"}
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-black/70">คะแนนและสถานะไม่ใช่การรับรองความปลอดภัย โปรดใช้วิจารณญาณและรายงานพฤติกรรมที่ทำให้รู้สึกไม่ปลอดภัยเสมอ</p>
    </section>
  );
}
