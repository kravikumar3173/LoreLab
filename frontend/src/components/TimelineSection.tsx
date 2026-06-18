import React, { useState } from "react";
import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import { motion } from "motion/react";
import { linkify } from "../utils/linkify";

interface TimelineProps {
  timeline: string[];
}

export function TimelineSection({ timeline }: TimelineProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!timeline || timeline.length === 0) return null;

  return (
    <div className="border border-theme rounded-xl overflow-hidden bg-secondary-theme backdrop-blur-sm">
      {/* Accordion Trigger for mobile, flat heading on desktop */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-elevated-theme/30 cursor-pointer md:cursor-default"
      >
        <div className="flex items-center gap-2">
          <Clock size={16} strokeWidth={1.5} className="text-zinc-400" />
          <span className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-zinc-400">
            Timeline
          </span>
        </div>
        
        {/* State arrow (mobile only) */}
        <div className="md:hidden text-secondary-theme">
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      {/* Accordion container */}
      <div className={`md:block ${isOpen ? "block" : "hidden"}`}>
        <div className="p-5 md:p-6 text-left relative">
          <div className="relative border-l-2 border-[#FF3B5C]/35 pl-5 ml-2.5 flex flex-col gap-6">
            {timeline.map((event, index) => {
              const isLast = index === timeline.length - 1;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                  className="relative text-left"
                >
                  {/* Vertical Bullet node */}
                  <span className="absolute -left-[27px] top-1 flex h-3 w-3 items-center justify-center">
                    <span className={`h-2.5 w-2.5 rounded-full bg-[#FF3B5C] relative ${isLast ? "animate-ping" : ""}`} />
                    {isLast && (
                       <span className="absolute inline-flex h-2 w-2 rounded-full bg-[#FF3B5C] brightness-125" />
                    )}
                  </span>

                  {/* Step indices */}
                  <span className="font-mono text-[10px] font-semibold text-[#FF3B5C]/70 block tracking-widest uppercase">
                    Stage 0{index + 1}
                  </span>
                  
                  {/* Event item text */}
                  <p className="font-sans text-[15px] leading-[1.6] text-zinc-300 font-normal mt-1 leading-relaxed">
                    {linkify(event)}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
