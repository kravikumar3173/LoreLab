import React from "react";
import { Globe, Twitter, MessageCircle, Play, Hash, Image } from "lucide-react";

interface PlatformBadgeProps {
  platform: string;
}

export function PlatformBadge({ platform }: PlatformBadgeProps) {
  const norm = platform?.toLowerCase() || "web";

  let styles = "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800/10 dark:text-zinc-400 dark:border-zinc-800/20";
  let icon = <Globe size={11} />;

  if (norm.includes("twitter") || norm.includes("x")) {
    styles = "bg-black text-white border-zinc-800";
    icon = <Twitter size={11} />;
  } else if (norm.includes("reddit")) {
    styles = "bg-orange-600/10 text-orange-500 border-orange-500/20";
    icon = <MessageCircle size={11} />;
  } else if (norm.includes("youtube")) {
    styles = "bg-red-600/10 text-red-500 border-red-500/20";
    icon = <Play size={11} />;
  } else if (norm.includes("discord")) {
    styles = "bg-indigo-600/10 text-indigo-400 border-indigo-500/20";
    icon = <Hash size={11} />;
  } else if (norm.includes("screenshot") || norm.includes("image")) {
    styles = "bg-teal-600/10 text-teal-400 border-teal-500/20";
    icon = <Image size={11} />;
  }

  return (
    <div className={`px-2.5 py-1 rounded-full border text-[11px] font-mono font-semibold flex items-center gap-1.5 transition-all uppercase tracking-wider ${styles}`}>
      {icon}
      <span className="block mt-0.5">{platform}</span>
    </div>
  );
}
