import { useAuth } from "@/_core/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { TrustScore } from "@/components/TrustScore";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { BadgeCheck, Check, ChevronRight, CircleAlert, ImagePlus, Loader2, ScanFace, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const allInterests = ["กาแฟ", "ท่องเที่ยว", "หนัง", "อาหาร", "ศิลปะ", "ดนตรี", "กีฬา", "หนังสือ"];

type FormData = {
  displayName: string;
  age: string;
  gender: string;
  memberRole: "chooser" | "chosen" | "";
  bio: string;
  city: string;
  languages: ("th" | "en" | "zh")[];
  interests: string[];
  photoUrl: string;
  consentSafetyScan: boolean;
};

const emptyForm: FormData = { displayName: "", age: "", gender: "", memberRole: "", bio: "", city: "", languages: ["th"], interests: [], photoUrl: "", consentSafetyScan: false };

export default function Profile() {
  const { isAuthenticated, user, loading } = useAuth();
  const utils = trpc.useUtils();
  const { data: profile, isLoading } = trpc.profile.mine.useQuery(undefined, { enabled: isAuthenticated });
  const { data: ratingSummary } = trpc.safety.rating.summary.useQuery(
    { userId: profile?.userId || 0 },
    { enabled: Boolean(profile?.userId) }
  );
  const { data: kycConfiguration } = trpc.profile.verification.configuration.useQuery(undefined, { enabled: isAuthenticated });
  const [form, setForm] = useState<FormData>(emptyForm);
  const update = trpc.profile.update.useMutation({
    onSuccess: () => { utils.profile.mine.invalidate(); toast.success("บันทึกโปรไฟล์แล้ว"); },
    onError: error => toast.error(error.message),
  });
  const verify = trpc.profile.verification.start.useMutation({
    onSuccess: result => {
      if (result.ready) {
        toast.success("กำลังส่งต่อไปยังผู้ให้บริการยืนยันตัวตน");
        window.location.assign(result.handoffUrl);
        return;
      }
      toast.message("ยังไม่ได้ตั้งค่าผู้ให้บริการ KYC สำหรับสภาพแวดล้อมนี้");
    },
    onError: error => toast.error(error.message),
  });

  useEffect(() => {
    if (!profile) return;
    setForm({
      displayName: profile.displayName || "", age: profile.age ? String(profile.age) : "", gender: profile.gender || "", memberRole: profile.memberRole || "",
      bio: profile.bio || "", city: profile.city || "", languages: profile.languages?.filter((item): item is "th" | "en" | "zh" => item === "th" || item === "en" || item === "zh") || ["th"],
      interests: profile.interests || [], photoUrl: profile.photoUrl || "", consentSafetyScan: profile.consentSafetyScan,
    });
  }, [profile]);

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) => setForm(current => ({ ...current, [key]: value }));
  const toggleInterest = (interest: string) => set("interests", form.interests.includes(interest) ? form.interests.filter(item => item !== interest) : [...form.interests, interest].slice(0, 12));
  const toggleLanguage = (language: "th" | "en" | "zh") => set("languages", form.languages.includes(language) ? form.languages.filter(item => item !== language) : [...form.languages, language]);
  const save = () => {
    if (!form.memberRole) return toast.error("กรุณาเลือกบทบาท ผู้เลือก หรือ ผู้ถูกเลือก");
    const age = Number(form.age);
    if (!Number.isInteger(age) || age < 18) return toast.error("ผู้ใช้ต้องมีอายุอย่างน้อย 18 ปี");
    update.mutate({ ...form, age, memberRole: form.memberRole, photoUrl: form.photoUrl || undefined });
  };

  if (loading || (isAuthenticated && isLoading)) return <AppShell><LoadingPage /></AppShell>;
  if (!isAuthenticated) return <AppShell><SignInGate onLogin={startLogin} /></AppShell>;

  const status = profile?.identityStatus || "unverified";
  return (
    <AppShell>
      <div className="container py-9 pb-20 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div>
            <p className="font-display text-sm font-black uppercase tracking-[0.15em] text-[#6045D2]">Profile studio</p>
            <h1 className="display-shadow mt-2 font-display text-4xl font-black uppercase leading-none sm:text-6xl">MAKE IT<br />CLEAR.</h1>
            <p className="mt-5 max-w-xl leading-7 text-black/70">ตั้งข้อมูลที่คุณสบายใจจะแชร์กับคนที่อาจแมตช์กัน โปรไฟล์ที่ชัดเจนช่วยลดความเข้าใจผิด และการตั้งบทบาทคือส่วนสำคัญของระบบแนะนำคู่</p>

            <section className="mt-8 rounded-[28px] border-2 border-black bg-white p-5 shadow-[6px_6px_0_#111] sm:p-7">
              <div className="flex items-center justify-between gap-4 border-b-2 border-black pb-4"><div><h2 className="font-display text-2xl font-black uppercase">Your profile</h2><p className="mt-1 text-sm text-black/60">ข้อมูลพื้นฐานสำหรับการแนะนำคู่</p></div><span className="rounded-full border-2 border-black bg-[#D6F7E8] px-3 py-1 text-xs font-black">Step 1 / 2</span></div>
              <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
                <ProfileAvatar name={form.displayName || user?.name || "คุณ"} url={form.photoUrl} size="lg" />
                <div className="flex-1"><Label htmlFor="photoUrl" className="font-display text-xs font-black uppercase tracking-wider">Profile photo URL</Label><div className="mt-2 flex gap-2"><div className="relative flex-1"><ImagePlus className="absolute left-3 top-1/2 size-4 -translate-y-1/2" /><Input id="photoUrl" value={form.photoUrl} onChange={event => set("photoUrl", event.target.value)} placeholder="https://…" className="h-11 border-2 border-black pl-9" /></div></div><p className="mt-2 text-xs leading-5 text-black/55">MVP รับ URL รูปภาพเท่านั้น รุ่นใช้งานจริงควรอัปโหลดผ่านพื้นที่เก็บข้อมูลที่เข้าถึงได้เฉพาะเจ้าของบัญชี</p></div>
              </div>
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <Field label="ชื่อที่แสดง" required><Input value={form.displayName} onChange={event => set("displayName", event.target.value)} placeholder="เช่น มิน" className="h-11 border-2 border-black" /></Field>
                <Field label="อายุ" required><Input type="number" min="18" max="99" value={form.age} onChange={event => set("age", event.target.value)} placeholder="18+" className="h-11 border-2 border-black" /></Field>
                <Field label="เพศ" required><Input value={form.gender} onChange={event => set("gender", event.target.value)} placeholder="อธิบายตามที่คุณสบายใจ" className="h-11 border-2 border-black" /></Field>
                <Field label="เมือง"><Input value={form.city} onChange={event => set("city", event.target.value)} placeholder="เช่น กรุงเทพฯ" className="h-11 border-2 border-black" /></Field>
              </div>
              <Field label="แนะนำตัว" className="mt-5"><Textarea value={form.bio} onChange={event => set("bio", event.target.value)} maxLength={500} placeholder="บอกสิ่งที่อยากให้คนอื่นรู้จักคุณ…" className="min-h-28 border-2 border-black" /><p className="mt-1 text-right text-xs text-black/45">{form.bio.length}/500</p></Field>

              <div className="mt-6 border-t-2 border-dashed border-black pt-6"><p className="font-display text-xs font-black uppercase tracking-[0.12em]">Your role <span className="text-red-600">*</span></p><p className="mt-1 text-sm text-black/65">ระบบจะแนะนำโปรไฟล์จากบทบาทที่ต่างกันเป็นหลัก</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><RoleButton active={form.memberRole === "chooser"} title="ผู้เลือก" subtitle="Chooser" description="อยากเป็นผู้เริ่มเลือกและค้นหาคนที่เข้ากัน" onClick={() => set("memberRole", "chooser")} tone="mint" /><RoleButton active={form.memberRole === "chosen"} title="ผู้ถูกเลือก" subtitle="Chosen" description="อยากให้คนที่มีความสนใจสอดคล้องกันมาพบคุณ" onClick={() => set("memberRole", "chosen")} tone="lavender" /></div></div>

              <div className="mt-6 grid gap-6 border-t-2 border-dashed border-black pt-6 sm:grid-cols-2"><div><p className="font-display text-xs font-black uppercase tracking-[0.12em]">Languages</p><div className="mt-3 flex flex-wrap gap-2">{(["th", "en", "zh"] as const).map(language => <button type="button" key={language} onClick={() => toggleLanguage(language)} className={`rounded-full border-2 border-black px-3 py-1.5 text-xs font-black ${form.languages.includes(language) ? "bg-[#F9DD70] shadow-[2px_2px_0_#111]" : "bg-white"}`}>{language === "th" ? "ไทย" : language === "en" ? "English" : "中文"}</button>)}</div></div><div><p className="font-display text-xs font-black uppercase tracking-[0.12em]">Interests</p><div className="mt-3 flex flex-wrap gap-2">{allInterests.map(interest => <button type="button" key={interest} onClick={() => toggleInterest(interest)} className={`rounded-full border-2 border-black px-3 py-1.5 text-xs font-bold ${form.interests.includes(interest) ? "bg-[#D6F7E8] shadow-[2px_2px_0_#111]" : "bg-white"}`}>{interest}</button>)}</div></div></div>

              <label className="mt-7 flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-black bg-[#FFF7C8] p-4"><Checkbox checked={form.consentSafetyScan} onCheckedChange={checked => set("consentSafetyScan", Boolean(checked))} className="mt-0.5 border-2 border-black" /><span><span className="block text-sm font-bold">ยินยอมให้ระบบวิเคราะห์ข้อความของฉันเพื่อเตือนความเสี่ยง</span><span className="mt-1 block text-xs leading-5 text-black/65">การวิเคราะห์จะใช้เพื่อแสดงสัญญาณความเสี่ยงก่อนส่งเท่านั้น ไม่ควรใช้เป็นหลักฐานยืนยันความน่าเชื่อถือของผู้ใช้รายใด</span></span></label>
              <div className="mt-7 flex flex-wrap justify-end gap-3"><Button variant="outline" onClick={() => setForm(emptyForm)} className="rounded-full border-2 border-black bg-white font-bold">ล้างแบบฟอร์ม</Button><Button onClick={save} disabled={update.isPending} className="rounded-full border-2 border-black bg-[#795FE7] px-5 font-display font-black uppercase text-white shadow-[3px_3px_0_#111] hover:bg-[#6045D2]">{update.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Check className="mr-2 size-4" />}บันทึกโปรไฟล์</Button></div>
            </section>
          </div>

          <aside className="space-y-5 lg:pt-14">
            <TrustScore verified={status === "verified"} average={ratingSummary?.average} count={ratingSummary?.count} />
            <section className="rounded-[25px] border-2 border-black bg-[#D9D0FF] p-5 shadow-[5px_5px_0_#111]"><div className="flex items-start gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-black bg-white"><ScanFace className="size-6" /></div><div><p className="font-display text-lg font-black uppercase">Identity check</p><p className="mt-1 text-sm leading-5 text-black/70">สถานะ: <b>{status === "pending" ? "รอตรวจสอบ" : status === "verified" ? "ยืนยันแล้ว" : "ยังไม่เริ่ม"}</b></p></div></div><div className="mt-4 rounded-xl border border-black bg-white/80 p-3 text-xs leading-5">เพื่อคุ้มครองข้อมูลส่วนบุคคล SafeMatch จะส่งต่อการตรวจเซลฟี่และบัตรประชาชนไปยังผู้ให้บริการ KYC ภายนอก โดยแอปเก็บเพียงสถานะและรหัสอ้างอิงเท่านั้น</div><div className={`mt-3 rounded-xl border p-3 text-xs leading-5 ${kycConfiguration?.configured ? "border-[#147A5A] bg-[#D6F7E8]" : "border-black bg-[#FFF7C8]"}`}>{kycConfiguration?.configured ? <>พร้อมเชื่อมต่อกับ <b>{kycConfiguration.providerId}</b> เอกสารจะไม่ผ่านเซิร์ฟเวอร์ SafeMatch</> : <>ยังไม่ได้เลือกผู้ให้บริการ KYC ปุ่มเริ่มยืนยันจะพร้อมใช้งานทันทีเมื่อเพิ่ม adapter ที่ผ่านการประเมิน</>}</div><Button onClick={() => verify.mutate({ consentToReview: true, returnUrl: window.location.origin + "/profile" })} disabled={!kycConfiguration?.configured || !profile?.memberRole || status === "pending" || verify.isPending} className="mt-4 w-full rounded-full border-2 border-black bg-black font-bold text-white hover:bg-black/80">{verify.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : <BadgeCheck className="mr-2 size-4" />}{status === "pending" ? "กำลังตรวจสอบ" : kycConfiguration?.configured ? "เริ่มยืนยันกับผู้ให้บริการ" : "รอเลือกผู้ให้บริการ KYC"}</Button></section>
            <section className="rounded-[25px] border-2 border-black bg-[#D6F7E8] p-5 shadow-[5px_5px_0_#111]"><div className="flex gap-3"><Sparkles className="size-6 shrink-0" /><div><p className="font-display text-lg font-black uppercase">Ready to discover?</p><p className="mt-1 text-sm leading-5 text-black/70">บันทึกบทบาทก่อน แล้วระบบจะคัดเฉพาะโปรไฟล์บทบาทตรงข้ามที่ยืนยันตัวตนแล้ว</p><a href="/discover" className="mt-4 inline-flex items-center gap-1 text-sm font-black underline decoration-2 underline-offset-4">ไปหน้าค้นหาคู่ <ChevronRight className="size-4" /></a></div></div></section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

function Field({ label, required, className = "", children }: { label: string; required?: boolean; className?: string; children: React.ReactNode }) { return <label className={`block ${className}`}><span className="font-display text-xs font-black uppercase tracking-[0.11em]">{label}{required && <span className="ml-1 text-red-600">*</span>}</span><div className="mt-2">{children}</div></label>; }
function RoleButton({ active, title, subtitle, description, onClick, tone }: { active: boolean; title: string; subtitle: string; description: string; onClick: () => void; tone: "mint" | "lavender" }) { return <button type="button" onClick={onClick} className={`relative min-h-[148px] rounded-2xl border-2 border-black p-4 text-left transition ${tone === "mint" ? "bg-[#D6F7E8]" : "bg-[#D9D0FF]"} ${active ? "translate-x-[2px] translate-y-[2px] shadow-[2px_2px_0_#111]" : "shadow-[4px_4px_0_#111] hover:-translate-y-0.5"}`}><span className="absolute right-3 top-3 flex size-6 items-center justify-center rounded-full border-2 border-black bg-white">{active && <Check className="size-4" />}</span><span className="font-display text-2xl font-black uppercase leading-none">{title}</span><span className="mt-1 block text-xs font-bold uppercase tracking-wider">{subtitle}</span><span className="mt-3 block max-w-[215px] text-sm leading-5 text-black/70">{description}</span></button>; }
function LoadingPage() { return <div className="container flex min-h-[55vh] items-center justify-center"><Loader2 className="size-8 animate-spin" /></div>; }
function SignInGate({ onLogin }: { onLogin: () => void }) { return <div className="container py-20"><div className="mx-auto max-w-xl rounded-[30px] border-2 border-black bg-[#D9D0FF] p-8 text-center shadow-[7px_7px_0_#111]"><CircleAlert className="mx-auto size-10" /><h1 className="mt-5 font-display text-4xl font-black uppercase">YOUR SPACE AWAITS</h1><p className="mt-4 leading-7 text-black/70">เข้าสู่ระบบเพื่อสร้างโปรไฟล์ กำหนดบทบาท และจัดการการยืนยันตัวตนของคุณ</p><Button onClick={onLogin} className="mt-6 rounded-full border-2 border-black bg-[#795FE7] font-display font-black uppercase text-white shadow-[3px_3px_0_#111]">เริ่มต้นอย่างปลอดภัย</Button></div></div>; }
