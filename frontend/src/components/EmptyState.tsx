import React from "react";
import { Sparkles, Compass } from "lucide-react";

interface EmptyStateProps {
  onGoHome?: () => void;
  message?: string;
}

export function EmptyState({ onGoHome, message }: EmptyStateProps) {
  return (
    <div className="w-full flex flex-col items-center justify-center py-16 px-4 text-center">
      {/* Calm Ocean Wave SVG illustration */}
      <div className="w-64 h-40 relative mb-6">
        <svg viewBox="0 0 200 120" fill="none" className="w-full h-full text-blue-500/10">
          <path d="M10 80 Q 50 60, 90 80 T 170 80" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="animate-pulse" />
          <path d="M30 95 Q 70 85, 110 95 T 190 95" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ animationDelay: "0.5s" }} className="animate-pulse" />
          <path d="M0 65 Q 40 50, 80 65 T 160 65" stroke="currentColor" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: "1s" }} className="animate-pulse" />
          {/* Flying Dove illustration */}
          <g transform="translate(110, 20)">
            <path d="M0,8 C5,-2 15,-2 20,4 C14,6 8,12 0,8 Z" fill="currentColor" className="text-zinc-600/30 dark:text-zinc-400/20" />
            <path d="M1,8 C12,12 18,18 24,10 C16,8 8,4 1,8 Z" fill="currentColor" className="text-zinc-600/20 dark:text-zinc-400/15" />
          </g>
        </svg>
      </div>

      <h3 className="font-mono text-sm uppercase tracking-wider text-zinc-500">
        No active discussions found.
      </h3>
      <p className="text-secondary-theme text-sm max-w-sm mt-3 leading-relaxed">
        {message || "The internet is unusually peaceful right now. Enjoy the calm!"}
      </p>

      {onGoHome && (
        <button
          onClick={onGoHome}
          className="mt-6 px-5 py-2.5 rounded-xl border border-theme text-secondary-theme hover:bg-hover-theme hover:text-primary-theme font-semibold text-xs tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <span>Go Home</span>
        </button>
      )}
    </div>
  );
}
