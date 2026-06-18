import React, { useState } from "react";
import { Gavel, ChevronUp, ChevronDown } from "lucide-react";
import { linkify } from "../utils/linkify";

interface VerdictSectionProps {
  verdict: string;
}

export function VerdictSection({ verdict }: VerdictSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!verdict) return null;

  return (
    <div className="border border-theme rounded-xl overflow-hidden bg-secondary-theme backdrop-blur-sm">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-elevated-theme/30 cursor-pointer md:cursor-default"
      >
        <div className="flex items-center gap-2">
          <Gavel size={16} strokeWidth={1.5} className="text-zinc-400" />
          <span className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-zinc-400">
            Verdict
          </span>
        </div>

        <div className="md:hidden text-secondary-theme">
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      <div className={`md:block ${isOpen ? "block" : "hidden"}`}>
        <div className="p-5 md:p-6 text-left">
          <div className="border-l-4 border-l-[#A855F7] bg-purple-500/[0.03] border-theme p-5 rounded-xl relative overflow-hidden group">
            {/* Elegant massive quote mark decoration in background */}
            <div className="absolute right-3 -bottom-5 text-purple-500/5 font-serif text-8xl select-none pointer-events-none font-bold">
              ”
            </div>
            
            <span className="font-mono text-[10px] font-bold text-[#A855F7] tracking-wider uppercase block">
              Court of Public Opinion
            </span>
            
            <p className="font-sans text-[15px] leading-[1.6] text-primary-theme font-medium italic leading-relaxed mt-2.5 relative z-10">
              <span>"</span>{linkify(verdict)}<span>"</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
