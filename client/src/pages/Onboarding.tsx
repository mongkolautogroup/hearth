import { useAuth } from "@/_core/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { CheckCircle2, HeartHandshake, Loader2, ShieldCheck } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

const copy = {
  th: { eyebrow: "SAFE START", title: "ตั้งใจให้ชัด\nเริ่มอย่างปลอดภัย", intro: "ก่อนเริ่มค้นหาคู่ เราจะขอข้อมูลขั้นต่ำเพื่อให้การแนะนำมีบริบทและให้คุณกำหนดการมองเห็นข้อมูลของตัวเอง", name: "ชื่อที่แสดง", age: "อายุ", gender: "เพศ", city: "เมือง", role: "บทบาท", intent: "เจตนาความสัมพันธ์", chooser: "ผู้เลือก", chosen: "ผู้ถูกเลือก", long: "ความสัมพันธ์ระยะยาว", dating: "ทำความรู้จัก", friend: "เพื่อนใหม่", undecided: "ยังไม่แน่ใจ", discover: "อนุญาตให้แนะนำโปรไฟล์ฉัน", scan: "ยินยอมให้ผู้ช่วยความปลอดภัยเตือนข้อความเสี่ยง", save: "เริ่มค้นหาคู่อย่างปลอดภัย", saved: "ตั้งค่าเริ่มต้นเรียบร้อย", consent: "คุณเปลี่ยนการตั้งค่าเหล่านี้ได้ภายหลังในโปรไฟล์", signIn: "กรุณาเข้าสู่ระบบก่อนเริ่ม" },
  en: { eyebrow: "SAFE START", title: "SET YOUR INTENT.\nSTART SAFELY.", intro: "Before discovery, we ask for the minimum information needed to make recommendations relevant while letting you control visibility.", name: "Display name", age: "Age", gender: "Gender", city: "City", role: "Role", intent: "Relationship intent", chooser: "Chooser", chosen: "Chosen", long: "Long-term relationship", dating: "Dating", friend: "New friends", undecided: "Still exploring", discover: "Allow my profile to appear in discovery", scan: "Allow the safety helper to flag risky messages", save: "START DISCOVERING SAFELY", saved: "Your safe-start settings are saved", consent: "You can update these settings later from your profile.", signIn: "Please sign in before starting." },
  zh: { eyebrow: "安全开始", title: "明确意图。\n安全开始。", intro: "开始发现之前，我们只收集必要信息以提供相关推荐，同时由你控制个人资料的可见性。", name: "显示名称", age: "年龄", gender: "性别", city: "城市", role: "角色", intent: "关系意图", chooser: "选择者", chosen: "被选择者", long: "长期关系", dating: "认识约会", friend: "结交朋友", undecided: "仍在探索", discover: "允许我的资料出现在发现中", scan: "允许安全助手提示有风险的消息", save: "安全开始发现", saved: "安全开始设置已保存", consent: "你可以之后在个人资料中修改这些设置。", signIn: "请先登录再开始。" },
} as const;

type Role = "chooser" | "chosen";
type Intent = "long_term" | "dating" | "friendship" | "undecided";

export default function Onboarding() {
  const { isAuthenticated, loading } = useAuth();
  const { language } = useI18n();
  const t = copy[language];
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const { data } = trpc.profile.onboarding.state.useQuery(undefined, { enabled: isAuthenticated });
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [city, setCity] = useState("");
  const [role, setRole] = useState<Role>("chooser");
  const [intent, setIntent] = useState<Intent>("dating");
  const [discoverable, setDiscoverable] = useState(true);
  const [safetyScan, setSafetyScan] = useState(true);
  useEffect(() => {
    const profile = data?.profile;
    if (!profile) return;
    setName(profile.displayName || ""); setAge(profile.age ? String(profile.age) : ""); setGender(profile.gender || ""); setCity(profile.city || "");
    setRole(profile.memberRole || "chooser"); setIntent(profile.relationshipIntent || "dating"); setDiscoverable(profile.privacyDiscoverable); setSafetyScan(profile.consentSafetyScan);
  }, [data]);
  const complete = trpc.profile.onboarding.complete.useMutation({ onSuccess: () => { utils.profile.onboarding.state.invalidate(); utils.profile.mine.invalidate(); toast.success(t.saved); navigate("/discover"); }, onError: error => toast.error(error.message) });
  const submit = () => {
    const numericAge = Number(age);
    if (!name.trim() || !gender.trim() || !city.trim() || !Number.isInteger(numericAge) || numericAge < 18) return toast.error(language === "th" ? "กรุณากรอกข้อมูลให้ครบ และยืนยันว่ามีอายุ 18 ปีขึ้นไป" : language === "zh" ? "请完善资料并确认年满 18 岁。" : "Complete all fields and confirm that you are at least 18.");
    complete.mutate({ displayName: name.trim(), age: numericAge, gender: gender.trim(), city: city.trim(), memberRole: role, relationshipIntent: intent, languages: [language], interests: [], consentSafetyScan: safetyScan, privacyDiscoverable: discoverable });
  };
  if (loading) return <AppShell><div className="container flex min-h-[50vh] items-center justify-center"><Loader2 className="animate-spin" /></div></AppShell>;
  if (!isAuthenticated) return <AppShell><div className="container py-20 text-center"><ShieldCheck className="mx-auto size-12" /><h1 className="mt-5 font-display text-4xl font-black uppercase">{t.signIn}</h1></div></AppShell>;
  return <AppShell><main className="container py-10 pb-20"><div className="mx-auto max-w-3xl"><p className="font-display text-sm font-black uppercase tracking-[.16em] text-[#6045D2]">{t.eyebrow}</p><h1 className="display-shadow mt-3 whitespace-pre-line font-display text-5xl font-black uppercase leading-[.86] sm:text-7xl">{t.title}</h1><p className="mt-6 max-w-2xl leading-7 text-black/70">{t.intro}</p><section className="mt-9 rounded-[30px] border-2 border-black bg-white p-6 shadow-[7px_7px_0_#111] sm:p-8"><div className="grid gap-4 sm:grid-cols-2"><Field label={t.name}><Input value={name} onChange={event => setName(event.target.value)} className="border-2 border-black" /></Field><Field label={t.age}><Input type="number" min="18" value={age} onChange={event => setAge(event.target.value)} className="border-2 border-black" /></Field><Field label={t.gender}><Input value={gender} onChange={event => setGender(event.target.value)} className="border-2 border-black" /></Field><Field label={t.city}><Input value={city} onChange={event => setCity(event.target.value)} className="border-2 border-black" /></Field></div><div className="mt-7"><p className="font-display text-xs font-black uppercase tracking-wider">{t.role}</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><Choice active={role === "chooser"} title={t.chooser} icon={<HeartHandshake className="size-5" />} onClick={() => setRole("chooser")} tone="mint" /><Choice active={role === "chosen"} title={t.chosen} icon={<HeartHandshake className="size-5" />} onClick={() => setRole("chosen")} tone="lavender" /></div></div><div className="mt-7"><p className="font-display text-xs font-black uppercase tracking-wider">{t.intent}</p><div className="mt-3 flex flex-wrap gap-2">{(["long_term", "dating", "friendship", "undecided"] as Intent[]).map(item => <button key={item} type="button" onClick={() => setIntent(item)} className={`rounded-full border-2 border-black px-3 py-2 text-sm font-bold ${intent === item ? "bg-[#F9DD70] shadow-[2px_2px_0_#111]" : "bg-white"}`}>{item === "long_term" ? t.long : item === "dating" ? t.dating : item === "friendship" ? t.friend : t.undecided}</button>)}</div></div><div className="mt-7 space-y-3 border-t-2 border-dashed border-black pt-6"><Toggle checked={discoverable} set={setDiscoverable} title={t.discover} /><Toggle checked={safetyScan} set={setSafetyScan} title={t.scan} /><p className="pl-1 text-xs leading-5 text-black/60">{t.consent}</p></div><div className="mt-8 flex justify-end"><Button onClick={submit} disabled={complete.isPending} className="rounded-full border-2 border-black bg-[#795FE7] px-6 font-bold text-white shadow-[3px_3px_0_#111]">{complete.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : <CheckCircle2 className="mr-2 size-4" />}{t.save}</Button></div></section></div></main></AppShell>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label><span className="font-display text-xs font-black uppercase tracking-wider">{label}</span><div className="mt-2">{children}</div></label>; }
function Choice({ active, title, icon, tone, onClick }: { active: boolean; title: string; icon: React.ReactNode; tone: "mint" | "lavender"; onClick: () => void }) { return <button type="button" onClick={onClick} className={`flex min-h-20 items-center justify-between rounded-2xl border-2 border-black p-4 text-left font-display text-xl font-black uppercase ${tone === "mint" ? "bg-[#D6F7E8]" : "bg-[#D9D0FF]"} ${active ? "shadow-[2px_2px_0_#111] translate-x-[2px] translate-y-[2px]" : "shadow-[4px_4px_0_#111]"}`}>{title}{icon}</button>; }
function Toggle({ checked, set, title }: { checked: boolean; set: (value: boolean) => void; title: string }) { return <label className="flex items-start gap-3 rounded-2xl border-2 border-black bg-[#FFF7C8] p-4"><Checkbox checked={checked} onCheckedChange={value => set(Boolean(value))} className="mt-0.5 border-2 border-black" /><span className="text-sm font-bold leading-5">{title}</span></label>; }
