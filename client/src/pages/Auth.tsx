import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/contexts/LanguageContext";
import { getUser, handleAuthCallback, login, signup } from "@netlify/identity";
import { ArrowLeft, Heart, ShieldCheck } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";

const content = {
  th: { title: "เริ่มต้นกับ Hearth", body: "สร้างพื้นที่พูดคุยที่ให้เกียรติและปลอดภัยสำหรับคุณ", login: "เข้าสู่ระบบ", signup: "สมัครสมาชิก", email: "อีเมล", password: "รหัสผ่าน", name: "ชื่อที่ต้องการแสดง", continue: "ดำเนินการต่อ", switchLogin: "มีบัญชีอยู่แล้ว? เข้าสู่ระบบ", switchSignup: "ยังไม่มีบัญชี? สมัครสมาชิก", confirmation: "เราได้ส่งลิงก์ยืนยันไปยังอีเมลของคุณแล้ว", back: "กลับหน้าแรก", error: "ไม่สามารถดำเนินการได้ โปรดลองอีกครั้ง" },
  en: { title: "Start with Hearth", body: "A respectful, safer space to make a meaningful connection.", login: "Sign in", signup: "Create account", email: "Email", password: "Password", name: "Display name", continue: "Continue", switchLogin: "Already a member? Sign in", switchSignup: "New to Hearth? Create an account", confirmation: "We sent a confirmation link to your email.", back: "Back home", error: "We could not complete that request. Please try again." },
  zh: { title: "从 Hearth 开始", body: "在尊重与安全的空间里，建立有意义的连接。", login: "登录", signup: "创建账户", email: "电子邮箱", password: "密码", name: "显示名称", continue: "继续", switchLogin: "已有账户？登录", switchSignup: "第一次使用 Hearth？创建账户", confirmation: "确认链接已发送到你的邮箱。", back: "返回首页", error: "暂时无法完成操作，请重试。" },
} as const;

export default function Auth() {
  const { language } = useI18n();
  const copy = content[language];
  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const callback = await handleAuthCallback();
        if (callback?.user && active) {
          window.location.assign("/onboarding");
          return;
        }
        const currentUser = await getUser();
        if (currentUser && active) setLocation("/onboarding");
      } catch {
        if (active) setError(copy.error);
      }
    })();
    return () => { active = false; };
  }, [copy.error, setLocation]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "login") {
        await login(email.trim(), password);
        window.location.assign("/onboarding");
        return;
      }
      await signup(email.trim(), password, name.trim() ? { full_name: name.trim() } : undefined);
      setNotice(copy.confirmation);
    } catch (cause) {
      setError(cause instanceof Error && cause.message ? cause.message : copy.error);
    } finally {
      setPending(false);
    }
  };

  return <main className="min-h-screen bg-[#F8F4EE] px-4 py-8 text-[#142A49] sm:py-14">
    <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_80px_rgba(20,42,73,0.12)] md:grid-cols-[0.9fr_1.1fr]">
      <section className="relative overflow-hidden bg-[#142A49] p-8 text-white sm:p-12">
        <div className="absolute -right-20 -top-16 h-56 w-56 rounded-full bg-[#F7D989]/20 blur-2xl" />
        <Link href="/" className="relative inline-flex items-center gap-2 text-sm text-[#F7D989] hover:text-white"><ArrowLeft size={16} />{copy.back}</Link>
        <div className="relative mt-20 max-w-sm">
          <div className="flex items-center gap-3 font-display text-2xl font-black tracking-[0.18em]"><Heart className="fill-[#F7D989] text-[#F7D989]" size={25} />HEARTH</div>
          <h1 className="mt-8 font-display text-4xl font-black leading-tight">{copy.title}</h1>
          <p className="mt-4 text-base leading-7 text-[#E8E3F7]">{copy.body}</p>
          <div className="mt-10 flex items-start gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 text-sm leading-6 text-[#E8E3F7]"><ShieldCheck className="mt-0.5 shrink-0 text-[#F7D989]" size={19} />{language === "th" ? "บัญชีและ session จัดการโดย Netlify Identity — ไม่เชื่อมต่อหรือพาไป Manus" : language === "zh" ? "账户与会话由 Netlify Identity 管理，不会跳转到 Manus。" : "Accounts and sessions are managed by Netlify Identity. Hearth does not redirect you to Manus."}</div>
        </div>
      </section>
      <section className="p-8 sm:p-12">
        <div className="flex gap-2 rounded-xl bg-[#F4F0FA] p-1">
          <button type="button" onClick={() => { setMode("login"); setError(null); setNotice(null); }} className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition ${mode === "login" ? "bg-white text-[#142A49] shadow-sm" : "text-[#6B6680]"}`}>{copy.login}</button>
          <button type="button" onClick={() => { setMode("signup"); setError(null); setNotice(null); }} className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition ${mode === "signup" ? "bg-white text-[#142A49] shadow-sm" : "text-[#6B6680]"}`}>{copy.signup}</button>
        </div>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          {mode === "signup" && <label className="block space-y-2 text-sm font-semibold"><span>{copy.name}</span><Input required value={name} onChange={event => setName(event.target.value)} autoComplete="name" /></label>}
          <label className="block space-y-2 text-sm font-semibold"><span>{copy.email}</span><Input required type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" /></label>
          <label className="block space-y-2 text-sm font-semibold"><span>{copy.password}</span><Input required type="password" minLength={8} value={password} onChange={event => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          {notice && <p className="rounded-xl bg-[#F5F0FF] px-4 py-3 text-sm text-[#4C396E]">{notice}</p>}
          <Button type="submit" disabled={pending} className="w-full rounded-xl bg-[#17365D] py-6 font-display text-base font-bold hover:bg-[#264B79]">{pending ? "…" : copy.continue}</Button>
        </form>
        <button type="button" className="mt-6 w-full text-sm font-semibold text-[#6B6680] hover:text-[#142A49]" onClick={() => setMode(current => current === "login" ? "signup" : "login")}>{mode === "login" ? copy.switchSignup : copy.switchLogin}</button>
      </section>
    </div>
  </main>;
}
