import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/LanguageContext";
import { Heart, Languages, LogOut, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { Link, useLocation } from "wouter";
import { MemphisMark } from "./MemphisMark";

const navItems = [
  { href: "/discover", key: "discover" as const, icon: Sparkles },
  { href: "/matches", key: "matches" as const, icon: Heart },
  { href: "/safety", key: "safety" as const, icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { language, setLanguage, t } = useI18n();
  const { isAuthenticated, user, logout } = useAuth();
  const [location] = useLocation();

  return (
    <div className="memphis-page min-h-screen overflow-x-hidden bg-[#FFFDF7] text-black">
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-40 memphis-grid" />
      <div className="pointer-events-none fixed right-[7%] top-24 -z-10 hidden size-20 rotate-12 rounded-full border-2 border-black bg-[#D6F7E8] lg:block" />
      <div className="pointer-events-none fixed left-[5%] top-[42%] -z-10 hidden size-0 border-x-[18px] border-b-[32px] border-x-transparent border-b-[#F9DD70] lg:block" />
      <header className="sticky top-0 z-40 border-b-2 border-black bg-[#FFFDF7]/90 backdrop-blur">
        <div className="container flex h-[76px] items-center justify-between gap-4">
          <MemphisMark />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
            <Link href="/" className={`rounded-full px-3 py-2 text-sm font-bold transition ${location === "/" ? "bg-black text-white" : "hover:bg-[#F9DD70]"}`}>{t("home")}</Link>
            {navItems.map(({ href, key, icon: Icon }) => (
              <Link key={href} href={href} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition ${location.startsWith(href) ? "bg-black text-white" : "hover:bg-[#F9DD70]"}`}>
                <Icon className="size-3.5" />{t(key)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="language-switch">{t("language")}</label>
            <div className="relative">
              <Languages className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2" />
              <select id="language-switch" value={language} onChange={event => setLanguage(event.target.value as typeof language)} className="h-9 rounded-full border-2 border-black bg-white pl-7 pr-2 text-xs font-black outline-none focus:ring-2 focus:ring-[#795FE7]">
                <option value="th">ไทย</option><option value="en">EN</option><option value="zh">中文</option>
              </select>
            </div>
            {isAuthenticated ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link href="/profile" className="inline-flex items-center gap-1.5 rounded-full border-2 border-black bg-[#D6F7E8] px-3 py-1.5 text-sm font-bold shadow-[2px_2px_0_#111] transition active:scale-95">
                  <UserRound className="size-4" />{user?.name || t("profile")}
                </Link>
                <button type="button" onClick={() => logout()} className="rounded-full p-2 hover:bg-[#FFE0E7]" aria-label={t("logout")}><LogOut className="size-4" /></button>
              </div>
            ) : (
              <Button onClick={() => startLogin()} className="hidden rounded-full border-2 border-black bg-[#795FE7] px-4 font-display font-black uppercase tracking-wide text-white shadow-[3px_3px_0_#111] hover:bg-[#6045D2] sm:inline-flex">{t("login")}</Button>
            )}
          </div>
        </div>
        <nav className="container flex gap-2 overflow-x-auto pb-3 md:hidden" aria-label="Mobile navigation">
          {navItems.map(({ href, key }) => <Link key={href} href={href} className={`whitespace-nowrap rounded-full border border-black px-3 py-1.5 text-xs font-bold ${location.startsWith(href) ? "bg-black text-white" : "bg-white"}`}>{t(key)}</Link>)}
          <Link href="/profile" className="whitespace-nowrap rounded-full border border-black bg-[#D6F7E8] px-3 py-1.5 text-xs font-bold">{t("profile")}</Link>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}
