import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/LanguageContext";
import { ArrowDownRight, BadgeCheck, CircleDotDashed, Diamond, HeartHandshake, ShieldAlert, ShieldCheck, Sparkles, Triangle } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const begin = () => isAuthenticated ? setLocation("/onboarding") : startLogin();

  return (
    <AppShell>
      <section className="container relative pb-16 pt-10 sm:pb-24 sm:pt-16">
        <div className="absolute right-2 top-5 hidden rotate-12 text-[#795FE7] sm:block"><Diamond className="size-12 fill-current" /></div>
        <div className="absolute left-[43%] top-2 hidden text-black lg:block"><CircleDotDashed className="size-10" /></div>
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-[#F9DD70] px-3 py-1.5 text-xs font-black uppercase tracking-[0.12em] shadow-lg">
              <ShieldCheck className="size-4" /> Thailand · 3 Languages · Safety first
            </div>
            <p className="mb-4 max-w-xl text-base font-bold text-black/70">{t("tagline")}</p>
            <h1 className="whitespace-pre-line font-display text-[clamp(3.3rem,9vw,7.8rem)] font-black uppercase leading-[0.82] tracking-[-0.075em]">{t("heroTitle")}</h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-black/75 sm:text-lg">{t("heroBody")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={begin} className="h-12 rounded-full border border-[#795FE7]/30 bg-[#795FE7] px-6 font-display font-black uppercase tracking-wide text-white shadow-lg hover:bg-[#6045D2]">
                {t("start")} <ArrowDownRight className="ml-1 size-5" />
              </Button>
              <Button variant="outline" onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })} className="h-12 rounded-full border border-black/10 bg-white px-6 font-bold shadow-lg hover:bg-[#D6F7E8]">{t("explore")}</Button>
            </div>
            <p className="mt-4 max-w-md text-xs leading-5 text-black/55">สำหรับผู้มีอายุ 18 ปีขึ้นไปเท่านั้น การใช้บริการไม่ใช่การรับประกันความปลอดภัยของบุคคลใด</p>
          </div>

          <div className="relative mx-auto w-full max-w-[500px] py-5">
            <div className="absolute -left-3 top-4 size-16 rounded-full border-2 border-black bg-[#D6F7E8]" />
            <Triangle className="absolute -right-1 top-0 size-20 fill-[#F9DD70] text-black" />
            <div className="relative overflow-hidden rounded-[36px] border border-black/10 bg-[#D9D0FF] p-4 shadow-xl">
              <div className="absolute inset-0 opacity-70 pattern-dots" />
              <div className="relative rounded-[27px] border border-black/10 bg-[#FFFDF7] p-5 sm:p-7">
                <div className="flex items-center justify-between"><span className="rounded-full bg-black px-3 py-1 text-xs font-black uppercase tracking-wider text-white">Your space</span><Sparkles className="size-7 fill-[#F9DD70] text-black" /></div>
                <div className="mt-7 grid grid-cols-[1fr_auto] gap-4">
                  <div>
                    <p className="font-display text-4xl font-black leading-none">CHOOSER<br /><span className="text-[#795FE7]">OR</span> CHOSEN?</p>
                    <p className="mt-3 text-sm leading-5 text-black/70">ตั้งบทบาทของคุณให้ชัด เพื่อให้เราเริ่มแนะนำคนที่มีบริบทเหมาะสม</p>
                  </div>
                  <div className="relative mt-3 size-20 rounded-[24px] border border-black/10 bg-[#FFE0E7] shadow-lg"><HeartHandshake className="absolute left-1/2 top-1/2 size-11 -translate-x-1/2 -translate-y-1/2" /></div>
                </div>
                <div className="mt-7 grid grid-cols-3 gap-2">
                  <span className="rounded-xl border border-black/10 bg-[#D6F7E8] p-2 text-center text-[10px] font-black uppercase">Role-led</span>
                  <span className="rounded-xl border border-black/10 bg-[#F9DD70] p-2 text-center text-[10px] font-black uppercase">Consent</span>
                  <span className="rounded-xl border border-black/10 bg-[#D9D0FF] p-2 text-center text-[10px] font-black uppercase">Report</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-[#251b3b] bg-[#251b3b] py-5 text-white"><div className="container flex items-center justify-center gap-4 overflow-hidden whitespace-nowrap font-display text-2xl font-black uppercase tracking-tight sm:text-3xl"><span>Consent</span><span className="text-[#F9DD70]">✦</span><span>Clarity</span><span className="text-[#D6F7E8]">✦</span><span>Connection</span><span className="text-[#D9D0FF]">✦</span><span>Care</span></div></section>

      <section className="container py-16 sm:py-24">
        <div className="mb-9 flex items-end justify-between gap-6"><div><p className="font-display text-sm font-black uppercase tracking-[0.16em] text-[#6045D2]">THE TRUST TOOLKIT</p><h2 className="mt-2 font-display text-4xl font-black uppercase leading-none sm:text-5xl">{t("safeByDesign")}</h2></div><Diamond className="hidden size-10 fill-[#F9DD70] sm:block" /></div>
        <div className="grid gap-5 md:grid-cols-3">
          <FeatureCard tone="mint" icon={<HeartHandshake className="size-8" />} index="01" title={t("roles")} text={t("rolesText")} />
          <FeatureCard tone="yellow" icon={<BadgeCheck className="size-8" />} index="02" title={t("conversations")} text={t("conversationsText")} />
          <FeatureCard tone="lavender" icon={<ShieldAlert className="size-8" />} index="03" title={t("aiGuard")} text={t("aiGuardText")} />
        </div>
      </section>
    </AppShell>
  );
}

function FeatureCard({ tone, icon, index, title, text }: { tone: "mint" | "yellow" | "lavender"; icon: React.ReactNode; index: string; title: string; text: string }) {
  const colors = { mint: "bg-[#D6F7E8]", yellow: "bg-[#F9DD70]", lavender: "bg-[#D9D0FF]" };
  return <article className={`${colors[tone]} relative min-h-[255px] overflow-hidden rounded-[28px] border border-black/10 p-6 shadow-xl`}><span className="absolute right-4 top-3 font-display text-6xl font-black leading-none text-black/10">{index}</span><div className="relative flex size-14 items-center justify-center rounded-2xl border border-black/10 bg-white shadow-lg">{icon}</div><h3 className="relative mt-8 font-display text-2xl font-black uppercase leading-none">{title}</h3><p className="relative mt-3 max-w-xs text-sm leading-6 text-black/75">{text}</p></article>;
}
