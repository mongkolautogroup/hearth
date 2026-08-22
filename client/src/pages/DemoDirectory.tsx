import { AppShell } from "@/components/AppShell";
import { demoProfiles } from "@/data/demoProfiles";
import { ArrowRight, BookOpen, BriefcaseBusiness, Check, Filter, RotateCcw, Search, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useI18n } from "@/contexts/LanguageContext";

const copy = {
  th: {
    eyebrow: "HEARTH · DEMO DIRECTORY",
    title: "เริ่มจากบทสนทนาที่\nมีความหมาย.",
    intro: "พื้นที่สาธิตเพื่อให้เห็นประสบการณ์การค้นหาคู่สำหรับคนที่มองหาความชัดเจน ความสบายใจ และความสัมพันธ์ที่เติบโตได้จริง",
    noticeTitle: "50 โปรไฟล์ตัวอย่างสำหรับการสาธิต",
    notice: "ชื่อ ประวัติ และความสนใจทั้งหมดเป็นข้อมูลสมมติ ภาพใช้เพื่อประกอบตัวอย่างเท่านั้น ไม่ใช่บัญชีสมาชิกจริง และไม่มีคะแนนหรือรีวิวจำลอง",
    search: "ค้นหาจากชื่อ อาชีพ เมือง หรือความสนใจ",
    all: "ทั้งหมด",
    chooser: "ผู้เลือก",
    chosen: "ผู้ถูกเลือก",
    longTerm: "ระยะยาว",
    meaningful: "ทำความรู้จัก",
    newConnection: "ความสัมพันธ์ใหม่",
    profiles: "โปรไฟล์ตัวอย่าง",
    showMore: "แสดงเพิ่ม",
    count: "พบ",
    people: "โปรไฟล์",
    imageLabel: "ภาพประกอบเดโม",
    imageNote: "ภาพประกอบอาจใช้ซ้ำ",
    role: "บทบาท",
    age: "ช่วงอายุ",
    city: "เมือง",
    intention: "เจตนาความสัมพันธ์",
    allCities: "ทุกเมือง",
    allAges: "ทุกช่วงอายุ",
    allIntentions: "ทุกเจตนา",
    age30: "30–34 ปี",
    age35: "35–39 ปี",
    age40: "40–45 ปี",
    clearFilters: "ล้างตัวกรอง",
    explore: "ดูโปรไฟล์ตัวอย่าง",
    noResults: "ยังไม่พบโปรไฟล์จากตัวกรองนี้",
    noResultsHelp: "ลองล้างตัวกรอง หรือเลือกความตั้งใจรูปแบบอื่น",
  },
  en: {
    eyebrow: "HEARTH · DEMO DIRECTORY",
    title: "START WITH A\nMEANINGFUL CONVERSATION.",
    intro: "A product showcase for people looking for clarity, comfort, and a relationship with room to grow.",
    noticeTitle: "50 sample profiles for this demonstration",
    notice: "Every name, biography, and interest is fictional. Images are illustrative only, not member accounts. No sample ratings or reviews are shown.",
    search: "Search by name, work, city, or interest",
    all: "All",
    chooser: "Chooser",
    chosen: "Chosen",
    longTerm: "Long-term",
    meaningful: "Meaningful dating",
    newConnection: "New connection",
    profiles: "Sample profiles",
    showMore: "Show more",
    count: "Showing",
    people: "profiles",
    imageLabel: "Demo image",
    imageNote: "Illustrative image may repeat",
    role: "Role",
    age: "Age range",
    city: "City",
    intention: "Relationship intention",
    allCities: "All cities",
    allAges: "All ages",
    allIntentions: "All intentions",
    age30: "30–34",
    age35: "35–39",
    age40: "40–45",
    clearFilters: "Clear filters",
    explore: "Explore sample profiles",
    noResults: "No profiles match this filter",
    noResultsHelp: "Try clearing a filter or choosing another relationship intention.",
  },
  zh: {
    eyebrow: "HEARTH · 演示资料库",
    title: "从一段有意义的\n对话开始。",
    intro: "为重视清晰、舒适和共同成长的人呈现的产品演示空间。",
    noticeTitle: "50 份演示用示例资料",
    notice: "所有姓名、简介和兴趣均为虚构。图片仅作示例，不代表真实会员账户；页面不展示虚构评分或评价。",
    search: "按姓名、职业、城市或兴趣搜索",
    all: "全部",
    chooser: "选择者",
    chosen: "被选择者",
    longTerm: "长期关系",
    meaningful: "认真交往",
    newConnection: "新的连接",
    profiles: "示例资料",
    showMore: "显示更多",
    count: "显示",
    people: "份资料",
    imageLabel: "演示图片",
    imageNote: "示例图片可能重复使用",
    role: "角色",
    age: "年龄范围",
    city: "城市",
    intention: "关系意图",
    allCities: "所有城市",
    allAges: "所有年龄",
    allIntentions: "所有意图",
    age30: "30–34 岁",
    age35: "35–39 岁",
    age40: "40–45 岁",
    clearFilters: "清除筛选",
    explore: "浏览示例资料",
    noResults: "没有符合当前筛选条件的资料",
    noResultsHelp: "请清除筛选条件或选择其他关系意图。",
  },
} as const;

type RoleFilter = "all" | "chooser" | "chosen";
type AgeFilter = "all" | "30-34" | "35-39" | "40-45";

export default function DemoDirectory() {
  const { language } = useI18n();
  const t = copy[language];
  const [role, setRole] = useState<RoleFilter>("all");
  const [ageRange, setAgeRange] = useState<AgeFilter>("all");
  const [city, setCity] = useState("all");
  const [intention, setIntention] = useState("all");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(12);
  const cities = useMemo(() => Array.from(new Set(demoProfiles.map(profile => profile.city))).sort(), []);
  const profiles = useMemo(() => demoProfiles.filter(profile => {
    const haystack = `${profile.name} ${profile.city} ${profile.occupation} ${profile.about} ${profile.interests.join(" ")}`.toLowerCase();
    const matchesQuery = haystack.includes(query.trim().toLowerCase());
    const matchesRole = role === "all" || (role === "chooser" && profile.role === "Chooser") || (role === "chosen" && profile.role === "Chosen");
    const matchesAge = ageRange === "all" || (ageRange === "30-34" && profile.age >= 30 && profile.age <= 34) || (ageRange === "35-39" && profile.age >= 35 && profile.age <= 39) || (ageRange === "40-45" && profile.age >= 40 && profile.age <= 45);
    const matchesCity = city === "all" || profile.city === city;
    const matchesIntention = intention === "all" || profile.intent === intention;
    return matchesQuery && matchesRole && matchesAge && matchesCity && matchesIntention;
  }), [ageRange, city, intention, query, role]);
  const shown = profiles.slice(0, visible);
  const selectRole = (next: RoleFilter) => { setRole(next); setVisible(12); };
  const resetFilters = () => { setRole("all"); setAgeRange("all"); setCity("all"); setIntention("all"); setQuery(""); setVisible(12); };
  const hasActiveFilters = role !== "all" || ageRange !== "all" || city !== "all" || intention !== "all" || Boolean(query);
  const intentLabel = (intent: typeof demoProfiles[number]["intent"]) => intent === "Long-term" ? t.longTerm : intent === "Meaningful dating" ? t.meaningful : t.newConnection;

  return <AppShell>
    <section className="mature-directory">
      <div className="container py-10 pb-20 sm:py-16">
        <div className="grid gap-8 border-b border-[#17365D]/10 pb-10 lg:grid-cols-[1.2fr_.8fr] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[#896A2B]"><Sparkles className="size-3.5" />{t.eyebrow}</p>
            <h1 className="mt-4 whitespace-pre-line font-display text-[clamp(3.25rem,7vw,6.7rem)] font-bold leading-[.9] tracking-[-.06em] text-[#142A49]">{t.title}</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#40526A] sm:text-lg">{t.intro}</p>
          </div>
          <aside className="rounded-[28px] border border-[#B99851]/35 bg-[linear-gradient(145deg,#FFFCF3,#F2EDF9)] p-5 shadow-[0_16px_40px_rgba(22,42,73,.09)] sm:p-6">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#17365D] text-[#F7D989]"><ShieldCheck className="size-5" /></div>
            <h2 className="mt-5 font-display text-xl font-bold text-[#142A49]">{t.noticeTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-[#516078]">{t.notice}</p>
          </aside>
        </div>

        <div className="mt-8 rounded-[28px] border border-[#17365D]/10 bg-white/80 p-4 shadow-[0_12px_32px_rgba(22,42,73,.07)] sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block min-w-0 flex-1 lg:max-w-xl"><Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#896A2B]" /><input value={query} onChange={event => { setQuery(event.target.value); setVisible(12); }} placeholder={t.search} className="h-12 w-full rounded-2xl border border-[#17365D]/15 bg-[#FFFEFB] pl-11 pr-4 text-sm text-[#142A49] outline-none placeholder:text-[#68758A] focus:border-[#896A2B] focus:ring-4 focus:ring-[#F7D989]/35" /></label>
            <p className="inline-flex items-center gap-2 text-sm font-medium text-[#516078]"><UsersRound className="size-4 text-[#896A2B]" />{t.count} <b className="font-semibold text-[#142A49]">{profiles.length}</b> {t.people}</p>
          </div>
          <div className="mt-5 border-t border-[#17365D]/10 pt-5"><div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs font-bold uppercase tracking-[.14em] text-[#896A2B]">{t.role}</p>{hasActiveFilters ? <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#17365D] hover:text-[#896A2B]"><RotateCcw className="size-3.5" />{t.clearFilters}</button> : null}</div><div className="mt-3 flex flex-wrap gap-2" aria-label="Demo profile role filters"><FilterButton active={role === "all"} onClick={() => selectRole("all")} label={t.all} /><FilterButton active={role === "chooser"} onClick={() => selectRole("chooser")} label={t.chooser} /><FilterButton active={role === "chosen"} onClick={() => selectRole("chosen")} label={t.chosen} /></div><div className="mt-5 grid gap-3 sm:grid-cols-3"><SelectFilter label={t.age} value={ageRange} onChange={value => { setAgeRange(value as AgeFilter); setVisible(12); }}><option value="all">{t.allAges}</option><option value="30-34">{t.age30}</option><option value="35-39">{t.age35}</option><option value="40-45">{t.age40}</option></SelectFilter><SelectFilter label={t.city} value={city} onChange={value => { setCity(value); setVisible(12); }}><option value="all">{t.allCities}</option>{cities.map(item => <option key={item} value={item}>{item}</option>)}</SelectFilter><SelectFilter label={t.intention} value={intention} onChange={value => { setIntention(value); setVisible(12); }}><option value="all">{t.allIntentions}</option><option value="Long-term">{t.longTerm}</option><option value="Meaningful dating">{t.meaningful}</option><option value="New connection">{t.newConnection}</option></SelectFilter></div></div>
        </div>

        <div className="mt-10 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#896A2B]">{t.profiles}</p><h2 className="mt-2 font-display text-3xl font-bold tracking-[-.04em] text-[#142A49] sm:text-4xl">{profiles.length} {t.people}</h2></div><Filter className="size-5 text-[#896A2B]" /></div>
        {shown.length ? <div className="mt-7 grid gap-6 sm:grid-cols-2">{shown.map(profile => <article key={profile.id} className="group overflow-hidden rounded-[28px] border border-[#17365D]/10 bg-white shadow-[0_14px_35px_rgba(22,42,73,.08)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_22px_42px_rgba(22,42,73,.15)]">
          <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_70%_24%,#F7D989_0%,#E9E4F2_36%,#CBD3E6_100%)]"><div className="flex size-28 items-center justify-center rounded-full border-[10px] border-white/55 bg-[#17365D] font-display text-4xl font-black text-[#F7D989] shadow-[0_16px_32px_rgba(20,42,73,.22)]">{profile.name.charAt(0)}</div><div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#142A49]/55 to-transparent" /><span className="absolute left-5 top-5 rounded-full border border-white/45 bg-[#142A49]/85 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.13em] text-white">{profile.role === "Chooser" ? t.chooser : t.chosen}</span><span className="absolute bottom-5 left-5 inline-flex items-center gap-1 text-xs font-medium text-white/90"><BookOpen className="size-3.5" />{t.imageNote}</span></div>
          <div className="p-6"><div className="flex items-start justify-between gap-4"><div><h3 className="font-display text-[1.7rem] font-bold tracking-[-.04em] text-[#142A49]">{profile.name}, {profile.age}</h3><p className="mt-1 text-base text-[#68758A]">{profile.city}</p></div><span className="shrink-0 rounded-full bg-[#F7E7BA] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.08em] text-[#72551D]">{intentLabel(profile.intent)}</span></div><p className="mt-5 flex items-center gap-2 text-base font-medium text-[#40526A]"><BriefcaseBusiness className="size-[18px] text-[#896A2B]" />{profile.occupation}</p><p className="mt-3 line-clamp-2 text-base leading-7 text-[#596981]">{profile.about}</p><div className="mt-5 flex flex-wrap gap-2">{profile.interests.slice(0, 3).map(interest => <span key={interest} className="rounded-full bg-[#EEF0F6] px-3 py-1.5 text-sm font-medium text-[#40526A]">{interest}</span>)}</div><button type="button" className="mt-6 inline-flex items-center gap-2 text-base font-semibold text-[#17365D] transition hover:text-[#896A2B]">{t.explore}<ArrowRight className="size-[18px]" /></button></div>
        </article>)}</div> : <section className="mt-8 rounded-[28px] border border-dashed border-[#17365D]/25 bg-white/70 px-6 py-16 text-center"><Search className="mx-auto size-7 text-[#896A2B]" /><h2 className="mt-4 font-display text-2xl font-bold text-[#142A49]">{t.noResults}</h2><p className="mt-2 text-sm text-[#596981]">{t.noResultsHelp}</p></section>}
        {visible < profiles.length ? <div className="mt-10 flex justify-center"><button type="button" onClick={() => setVisible(amount => amount + 12)} className="inline-flex h-12 items-center gap-2 rounded-full bg-[#17365D] px-6 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(23,54,93,.2)] transition hover:bg-[#264B79]"><Sparkles className="size-4 text-[#F7D989]" />{t.showMore}</button></div> : null}
      </div>
    </section>
  </AppShell>;
}

function FilterButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return <button type="button" onClick={onClick} className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${active ? "bg-[#17365D] text-white shadow-sm" : "border border-[#17365D]/12 bg-[#F9F8F5] text-[#40526A] hover:border-[#896A2B]/50 hover:bg-[#FFF9E9]"}`}>{active ? <Check className="mr-1 inline size-3.5" /> : null}{label}</button>;
}

function SelectFilter({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#596981]">{label}</span><select value={value} onChange={event => onChange(event.target.value)} className="h-11 w-full rounded-xl border border-[#17365D]/15 bg-[#FFFEFB] px-3 text-sm font-medium text-[#17365D] outline-none focus:border-[#896A2B] focus:ring-4 focus:ring-[#F7D989]/35">{children}</select></label>;
}
