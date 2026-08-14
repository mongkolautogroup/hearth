import { Heart } from "lucide-react";
import { Link } from "wouter";

export function MemphisMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5 no-underline" aria-label="SafeMatch Thailand home">
      <span className="relative flex size-10 items-center justify-center rounded-[14px] border-2 border-black bg-[#D6F7E8] shadow-[4px_4px_0_#111] transition-transform duration-150 group-active:scale-95">
        <span className="absolute -right-1.5 -top-1.5 size-3 rounded-full border-2 border-black bg-[#F9DD70]" />
        <Heart className="size-5 fill-black text-black" aria-hidden="true" />
      </span>
      {!compact && <span className="font-display text-xl font-black tracking-[-0.08em] text-black">SAFE<span className="text-[#795FE7]">MATCH</span></span>}
    </Link>
  );
}
