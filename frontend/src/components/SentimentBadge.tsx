import React from "react";
import { AlertCircle, GitFork, Laugh, HelpCircle, Zap, Heart } from "lucide-react";

interface SentimentBadgeProps {
  sentiment: string;
}

export function SentimentBadge({ sentiment }: SentimentBadgeProps) {
  const normalized = sentiment?.toLowerCase() || "confused";

  const map: Record<string, { label: string; icon: React.ReactNode; classes: string }> = {
    "mostly angry": {
      label: "Mostly Angry",
      icon: <AlertCircle size={12} />,
      classes: "bg-red-500/10 text-red-500 border-red-500/20"
    },
    "divided": {
      label: "Divided",
      icon: <GitFork size={12} />,
      classes: "bg-purple-500/10 text-purple-400 border-purple-500/20"
    },
    "amused": {
      label: "Amused",
      icon: <Laugh size={12} />,
      classes: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
    },
    "confused": {
      label: "Confused",
      icon: <HelpCircle size={12} />,
      classes: "bg-blue-500/10 text-blue-400 border-blue-500/20"
    },
    "shocked": {
      label: "Shocked",
      icon: <Zap size={12} />,
      classes: "bg-pink-500/10 text-pink-400 border-pink-500/20"
    },
    "supportive": {
      label: "Supportive",
      icon: <Heart size={12} />,
      classes: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
    }
  };

  // Find matches or fallback
  const match = Object.keys(map).find(key => normalized.includes(key)) || "confused";
  const { label, icon, classes } = map[match];

  return (
    <div className={`px-2.5 py-1 rounded-full border text-[11px] font-mono font-semibold flex items-center gap-1.5 transition-all text-center ${classes}`}>
      {icon}
      <span className="uppercase tracking-wider block mt-0.5">{label}</span>
    </div>
  );
}
