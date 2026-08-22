import { useAuth } from "@/_core/hooks/useAuth";
import { AppShell } from "@/components/AppShell";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { TrustScore } from "@/components/TrustScore";
import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { Ban, CircleAlert, Heart, Loader2, MapPin, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function Discover() {
  const { isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const { data: profile } = trpc.profile.mine.useQuery(undefined, { enabled: isAuthenticated });
  const { data: onboarding } = trpc.profile.onboarding.state.useQuery(undefined, { enabled: isAuthenticated });
  const { data: suggestions, isLoading } = trpc.profile.suggestions.useQuery({ limit: 8 }, { enabled: isAuthenticated && Boolean(profile?.memberRole) });
  const swipe = trpc.matching.swipe.useMutation({
    onSuccess: data => { utils.profile.suggestions.invalidate(); if (data.matched) { toast.success("แมตช์แล้ว! เริ่มบทสนทนาได้เลย"); setLocation("/matches"); } },
    onError: error => toast.error(error.message),
  });

  if (loading) return <AppShell><Loader /></AppShell>;
  if (!isAuthenticated) return <AppShell><AccessGate onLogin={startLogin} /></AppShell>;
  const memberRole = profile?.memberRole;
  return <AppShell><div className="container py-10 pb-20 sm:py-16"><div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="font-display text-xs font-black tracking-[.18em] text-[#795FE7]">DISCOVER AT YOUR PACE</p><h1 className="mt-3 font-display text-5xl font-black leading-[.9] sm:text-7xl">FIND A<br /><span className="text-[#795FE7]">GOOD FIT.</span></h1></div><div className="max-w-sm rounded-2xl bg-white/85 p-4 text-sm leading-5 shadow-xl"><b>สำหรับคุณ:</b> {memberRole === "chooser" ? "เริ่มจากคนที่เปิดรับการถูกค้นหา" : memberRole === "chosen" ? "ค้นหาคนที่กำลังมองหาการเชื่อมต่อแบบเดียวกัน" : "ตั้งบทบาทในโปรไฟล์ก่อน"}<br /><span className="mt-1 block text-black/55">เรียงจากบทบาท ภาษา และความสนใจที่ใกล้กัน</span></div></div>
    {!onboarding?.completed ? <EmptyRole onGo={() => setLocation("/onboarding")} /> : !memberRole ? <EmptyRole onGo={() => setLocation("/onboarding")} /> : isLoading ? <Loader /> : !suggestions?.length ? <EmptySuggestions /> : <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{suggestions.map(person => <article key={person.id} className="overflow-hidden rounded-[30px] border border-black bg-white/85 shadow-xl"><div className="relative min-h-[145px] bg-[#e7e1ff] p-5"><span className="absolute left-5 top-5 rounded-full bg-white px-3 py-1 text-xs font-black">{person.memberRole === "chooser" ? "CHOOSER" : "CHOSEN"}</span><span className="absolute bottom-4 right-5 text-6xl text-white/70">✦</span></div><div className="relative -mt-11 p-5"><ProfileAvatar name={person.displayName} url={person.photoUrl} size="lg" /><div className="mt-4 flex items-start justify-between gap-3"><div><h2 className="font-display text-3xl font-black leading-none">{person.displayName}</h2><p className="mt-2 inline-flex items-center gap-1 text-sm text-black/55"><MapPin className="size-3.5" />{person.city || "Thailand"}{person.age ? ` · ${person.age}` : ""}</p></div><Sparkles className="size-6 text-[#795FE7]" /></div><p className="mt-4 min-h-12 text-sm leading-6 text-black/65">{person.bio || "สมาชิกยังไม่ได้เพิ่มคำแนะนำตัว"}</p><div className="mt-4 flex flex-wrap gap-2">{person.interests?.slice(0, 4).map(interest => <span key={interest} className="rounded-full bg-[#dff7ee] px-2.5 py-1 text-xs font-bold">{interest}</span>)}</div><div className="mt-5"><TrustScore ready={Boolean(person.photoUrl && person.bio)} compact /></div><div className="mt-5 grid grid-cols-2 gap-3"><Button onClick={() => swipe.mutate({ targetUserId: person.userId, decision: "pass" })} disabled={swipe.isPending} className="h-11 rounded-full border border-black/15 bg-white font-bold text-black hover:bg-[#fbe6ef]"><X className="mr-1 size-4" />Pass</Button><Button onClick={() => swipe.mutate({ targetUserId: person.userId, decision: "like" })} disabled={swipe.isPending} className="h-11 rounded-full bg-[#251b3b] font-bold text-white hover:bg-[#6045D2]"><Heart className="mr-1 size-4 fill-current" />Like</Button></div></div></article>)}</div>}</div></AppShell>;
}
function Loader() { return <div className="container flex min-h-[45vh] items-center justify-center"><Loader2 className="size-9 animate-spin" /></div>; }
function AccessGate({ onLogin }: { onLogin: () => void }) { return <div className="container py-20"><div className="mx-auto max-w-xl rounded-[30px] border-2 border-black bg-[#D6F7E8] p-8 text-center shadow-[7px_7px_0_#111]"><Sparkles className="mx-auto size-10" /><h1 className="mt-5 font-display text-4xl font-black uppercase">DISCOVER WITH INTENT</h1><p className="mt-4 text-black/70">เข้าสู่ระบบ แล้วเลือกบทบาทของคุณก่อนเริ่มค้นหาคู่</p><Button onClick={onLogin} className="mt-6 rounded-full border-2 border-black bg-black font-bold text-white">เข้าสู่ระบบ</Button></div></div>; }
function EmptyRole({ onGo }: { onGo: () => void }) { return <div className="mt-9 rounded-[28px] border-2 border-black bg-[#FFF7C8] p-8 text-center shadow-[6px_6px_0_#111]"><CircleAlert className="mx-auto size-10" /><h2 className="mt-4 font-display text-3xl font-black uppercase">CHOOSE YOUR ROLE FIRST</h2><p className="mx-auto mt-3 max-w-xl leading-7 text-black/70">เพื่อปกป้องเจตนาของสมาชิกและสร้างคำแนะนำที่มีบริบท SafeMatch จะไม่เริ่มแนะนำคู่จนกว่าคุณจะเลือก Chooser หรือ Chosen</p><Button onClick={onGo} className="mt-6 rounded-full border-2 border-black bg-[#795FE7] font-bold text-white shadow-[3px_3px_0_#111]">ไปตั้งค่าโปรไฟล์</Button></div>; }
function EmptySuggestions() { return <div className="mt-9 rounded-[28px] bg-white/80 p-8 text-center shadow-xl"><Ban className="mx-auto size-10 text-[#795FE7]" /><h2 className="mt-4 font-display text-3xl font-black">NOTHING TO SWIPE YET</h2><p className="mx-auto mt-3 max-w-xl leading-7 text-black/65">ยังไม่มีโปรไฟล์บทบาทที่ตรงกันในตอนนี้ ลองเติมความสนใจหรือกลับมาใหม่ภายหลัง เพื่อให้คำแนะนำมีบริบทที่ใกล้กับคุณมากขึ้น</p></div>; }
