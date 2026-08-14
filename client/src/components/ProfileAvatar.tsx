import { UserRound } from "lucide-react";

export function ProfileAvatar({ name, url, size = "md" }: { name: string; url?: string | null; size?: "sm" | "md" | "lg" }) {
  const classes = { sm: "size-9 text-sm", md: "size-12 text-base", lg: "size-24 text-3xl" }[size];
  if (url) {
    return <img src={url} alt={name} className={`${classes} rounded-[18px] border-2 border-black object-cover shadow-[3px_3px_0_#111]`} />;
  }
  return (
    <div className={`${classes} flex shrink-0 items-center justify-center rounded-[18px] border-2 border-black bg-[#D9D0FF] font-display font-black shadow-[3px_3px_0_#111]`} aria-label={name}>
      {name ? name.slice(0, 1).toUpperCase() : <UserRound className="size-5" />}
    </div>
  );
}
