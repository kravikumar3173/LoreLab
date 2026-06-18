import React, { useState } from "react";
import { ChevronUp, ChevronDown, Scale } from "lucide-react";
import { linkify } from "../utils/linkify";

interface Argument {
  label: string;
  argument: string;
}

interface SidesSectionProps {
  sides: Argument[];
}

export function SidesSection({ sides }: SidesSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!sides || sides.length === 0) return null;

  return (
    <div className="border border-theme rounded-xl overflow-hidden bg-secondary-theme backdrop-blur-sm">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-elevated-theme/30 cursor-pointer md:cursor-default"
      >
        <div className="flex items-center gap-2">
          <Scale size={16} strokeWidth={1.5} className="text-zinc-400" />
          <span className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-zinc-400">
            Arguments
          </span>
        </div>

        <div className="md:hidden text-secondary-theme">
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      <div className={`md:block ${isOpen ? "block" : "hidden"}`}>
        <div className="p-5 md:p-6 text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sides.map((side, index) => {
              // Alternative styles representing opposing points of view
              const isSideA = index === 0;
              const borderClass = isSideA ? "border-l-4 border-l-[#FF3B5C]" : "border-l-4 border-l-[#3B82F6]";
              const bgClass = isSideA 
                ? "bg-red-500/[0.03] border-[#FF3B5C]/10 hover:border-[#FF3B5C]/25" 
                : "bg-blue-500/[0.03] border-[#3B82F6]/10 hover:border-[#3B82F6]/25";
              const labelColor = isSideA ? "text-[#FF3B5C]" : "text-[#3B82F6]";
              const sideLabel = isSideA ? "Side A" : "Side B";

              return (
                <div 
                  key={index} 
                  className={`p-5 rounded-xl border transition-all ${borderClass} ${bgClass}`}
                >
                  <span className={`font-mono text-[10px] font-bold uppercase tracking-widest ${labelColor}`}>
                    {sideLabel}
                  </span>
                  <h4 className="font-display font-bold text-base text-primary-theme block mt-1.5 leading-tight">
                    {side.label}
                  </h4>
                  <p className="text-sm text-secondary-theme font-normal leading-relaxed mt-2.5">
                    {linkify(side.argument)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
