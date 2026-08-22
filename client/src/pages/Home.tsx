import { useAuth } from "@/_core/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import { useI18n } from "@/contexts/LanguageContext";
import { ArrowRight, CheckCircle2, HeartHandshake, LockKeyhole, MessageCircleHeart, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { Link, useLocation } from "wouter";

const copy = {
  th: { eyebrow: "SAFE MATCH · THAILAND", title: "ความสัมพันธ์ที่ดี\nเริ่มจากความชัดเจน.", intro: "SafeMatch ออกแบบสำหรับผู้ใหญ่ที่ให้ค่ากับบทสนทนาที่มีความหมาย ความสบายใจ และการทำความรู้จักกันอย่างเคารพ", primary: "สร้างโปรไฟล์ของฉัน", secondary: "ดูตัวอย่างโปรไฟล์", note: "สำหรับผู้มีอายุ 18 ปีขึ้นไป · เครื่องมือความปลอดภัยไม่ใช่การรับประกันพฤติกรรมของบุคคลใด", panelTitle: "THE INTENT LENS", panelBody: "ก่อนเริ่ม แค่ให้สิ่งสำคัญของคุณนำบทสนทนา", lens: [["บทบาทชัดเจน", "เลือก Chooser หรือ Chosen ให้ตรงกับจังหวะที่คุณสบายใจ"], ["ความตั้งใจตรงกัน", "สื่อสารเป้าหมายของความสัมพันธ์ตั้งแต่จุดเริ่มต้น"], ["พื้นที่ที่ปลอดภัยกว่า", "รายงาน บล็อก และวางแผนการนัดได้จากจุดเดียว"]], sectionEyebrow: "BUILT FOR THOUGHTFUL CONNECTIONS", sectionTitle: "ออกแบบให้ความสัมพันธ์\nมีพื้นที่เติบโต", pillars: [["เริ่มจากความเข้าใจ", "คำถามและข้อมูลโปรไฟล์ที่ช่วยให้เลือกคนที่คุยกันรู้เรื่อง"], ["รักษาขอบเขตของคุณ", "เครื่องมือความปลอดภัยอยู่ใกล้มือเสมอ โดยไม่ทำให้บรรยากาศตึงเครียด"], ["คุยกันในจังหวะที่ใช่", "แชต คะแนน และการจัดการคู่ที่แมตช์อย่างให้เกียรติทั้งสองฝ่าย"]] },
  en: { eyebrow: "SAFE MATCH · THAILAND", title: "A GOOD RELATIONSHIP\nSTARTS WITH CLARITY.", intro: "SafeMatch is designed for adults who value meaningful conversation, comfort, and meeting each other with respect.", primary: "Create my profile", secondary: "Explore demo profiles", note: "For adults 18+ · Safety tools do not guarantee any person's behaviour.", panelTitle: "THE INTENT LENS", panelBody: "Let what matters to you guide the first conversation.", lens: [["Clear roles", "Choose Chooser or Chosen at a pace that feels comfortable."], ["Aligned intention", "Share what you are looking for from the very beginning."], ["A safer space", "Report, block, and plan a date from one considered space."]], sectionEyebrow: "BUILT FOR THOUGHTFUL CONNECTIONS", sectionTitle: "MAKE ROOM FOR A\nRELATIONSHIP TO GROW", pillars: [["Begin with understanding", "Profile prompts that help you choose someone you can genuinely talk with."], ["Keep your boundaries", "Safety tools stay close at hand without making the experience feel clinical."], ["Take your time", "Chat, feedback, and match management designed to respect both people."]] },
  zh: { eyebrow: "SAFE MATCH · THAILAND", title: "好的关系，\n从清晰开始。", intro: "SafeMatch 为重视有意义的对话、舒适感和彼此尊重的成年人而设计。", primary: "创建我的资料", secondary: "浏览示例资料", note: "仅限 18 岁以上成年人 · 安全工具不能保证任何人的行为。", panelTitle: "THE INTENT LENS", panelBody: "让真正重要的事引导第一段对话。", lens: [["角色清晰", "以你觉得舒适的节奏选择选择者或被选择者。"], ["意图一致", "从一开始就表达你在寻找的关系。"], ["更安心的空间", "在一个清晰的空间内举报、屏蔽和规划约会。"]], sectionEyebrow: "BUILT FOR THOUGHTFUL CONNECTIONS", sectionTitle: "让关系拥有\n成长的空间", pillars: [["从理解开始", "通过资料提示，找到真正聊得来的人。"], ["守住你的边界", "安全工具随时可用，但不会让体验变得生硬。"], ["按照自己的节奏", "聊天、反馈和配对管理都尊重双方。"]] },
} as const;

export default function Home() {
  const { isAuthenticated } = useAuth();
  const { language } = useI18n();
  const t = copy[language];
  const [, setLocation] = useLocation();
  const begin = () => isAuthenticated ? setLocation("/onboarding") : startLogin();
  const icons = [UsersRound, MessageCircleHeart, ShieldCheck];
  const pillarIcons = [HeartHandshake, LockKeyhole, MessageCircleHeart];

  return <AppShell>
    <section className="container pb-16 pt-8 sm:pb-24 sm:pt-14">
      <div className="overflow-hidden rounded-[36px] border border-[#17365D]/10 bg-[#142A49] shadow-[0_24px_60px_rgba(20,42,73,.2)]">
        <div className="grid lg:grid-cols-[1.1fr_.9fr]">
          <div className="relative p-7 sm:p-11 lg:p-14"><div className="absolute -left-16 -top-20 size-64 rounded-full bg-[#725792]/35 blur-3xl" /><div className="absolute bottom-0 right-0 size-52 rounded-full bg-[#F7D989]/15 blur-3xl" />
            <div className="relative"><p className="inline-flex items-center gap-2 rounded-full border border-[#F7D989]/40 bg-white/8 px-3 py-1.5 text-xs font-semibold tracking-[.14em] text-[#F7D989]"><Sparkles className="size-3.5" />{t.eyebrow}</p><h1 className="mt-7 whitespace-pre-line font-display text-[clamp(3.3rem,7.4vw,7rem)] font-bold leading-[.88] tracking-[-.065em] text-white">{t.title}</h1><p className="mt-7 max-w-2xl text-base leading-8 text-[#DDE5F2] sm:text-lg">{t.intro}</p><div className="mt-9 flex flex-wrap gap-3"><Button onClick={begin} className="h-12 rounded-full bg-[#F7D989] px-6 text-base font-semibold text-[#142A49] shadow-none hover:bg-[#FFF1C9]">{t.primary}<ArrowRight className="ml-2 size-[18px]" /></Button><Link href="/demo" className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 text-base font-semibold text-white transition hover:bg-white/10">{t.secondary}</Link></div><p className="mt-6 max-w-xl text-xs leading-5 text-[#CBD5E7]">{t.note}</p></div>
          </div>
          <aside className="relative border-t border-white/10 bg-[linear-gradient(155deg,#263C62,#382C56)] p-7 sm:p-11 lg:border-l lg:border-t-0 lg:p-14"><div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_10%,rgba(247,217,137,.22),transparent_13rem)]" /><div className="relative"><p className="text-xs font-bold tracking-[.2em] text-[#F7D989]">{t.panelTitle}</p><p className="mt-5 max-w-sm text-xl leading-8 text-white">{t.panelBody}</p><div className="mt-10 space-y-6">{t.lens.map(([title, body], index) => { const Icon = icons[index]; return <div key={title} className="flex gap-4"><span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#F7D989]"><Icon className="size-5" /></span><div><h2 className="text-base font-semibold text-white">{title}</h2><p className="mt-1 text-sm leading-6 text-[#D8E0EE]">{body}</p></div></div>; })}</div></div></aside>
        </div>
      </div>
      <div className="mt-16 sm:mt-24"><p className="text-xs font-bold tracking-[.18em] text-[#896A2B]">{t.sectionEyebrow}</p><h2 className="mt-4 whitespace-pre-line font-display text-[clamp(2.5rem,5vw,4.8rem)] font-bold leading-[.92] tracking-[-.055em] text-[#142A49]">{t.sectionTitle}</h2><div className="mt-10 grid gap-5 md:grid-cols-3">{t.pillars.map(([title, body], index) => { const Icon = pillarIcons[index]; return <article key={title} className="rounded-[28px] border border-[#17365D]/10 bg-white/85 p-6 shadow-[0_14px_34px_rgba(22,42,73,.08)] sm:p-7"><span className="flex size-12 items-center justify-center rounded-2xl bg-[#EEF0F6] text-[#17365D]"><Icon className="size-6" /></span><h3 className="mt-7 font-display text-2xl font-bold tracking-[-.04em] text-[#142A49]">{title}</h3><p className="mt-3 text-base leading-7 text-[#5B6A80]">{body}</p><div className="mt-6 h-px w-12 bg-[#D4B665]" /></article>; })}</div></div>
    </section>
  </AppShell>;
}
