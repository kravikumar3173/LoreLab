import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

interface DramaScoreProps {
  score: number;
}

export function DramaScore({ score }: DramaScoreProps) {
  const safeScore = (typeof score === "number" && !isNaN(score)) ? score : 5;
  const [animatedScore, setAnimatedScore] = useState(0);

  // Animate the text score from 0 to target on mount
  useEffect(() => {
    let start = 0;
    const duration = 1200; // ms
    const increment = safeScore / (duration / 16); // ~60fps
    const timer = setInterval(() => {
      start += increment;
      if (start >= safeScore) {
        setAnimatedScore(safeScore);
        clearInterval(timer);
      } else {
        setAnimatedScore(parseFloat(start.toFixed(1)));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [safeScore]);

  // Color mapping
  const getColor = (s: number) => {
    if (s <= 3) return { stroke: "#22C55E", text: "text-emerald-500", label: "Low" };
    if (s <= 6) return { stroke: "#F59E0B", text: "text-amber-500", label: "Moderate" };
    return { stroke: "#FF3B5C", text: "text-[#FF3B5C]", label: "Severe" };
  };

  const { stroke, text, label } = getColor(safeScore);

  // SVG parameters
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (safeScore / 10) * circumference;

  return (
    <div className="w-full font-mono">
      {/* 1. Mobile Horizontal Progress Bar (hidden on md+) */}
      <div className="block md:hidden text-left bg-elevated-theme/30 border border-theme/40 rounded-xl p-4">
        <div className="flex justify-between items-center mb-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-secondary-theme">
            Intensity Score
          </span>
          <span className={`text-sm font-bold font-mono ${text}`}>
            {safeScore}/10 — {label}
          </span>
        </div>
        
        {/* Background track */}
        <div className="w-full h-2.5 bg-primary-theme rounded-full overflow-hidden border border-theme">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${safeScore * 10}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            style={{ backgroundColor: stroke }}
            className="h-full rounded-full"
          />
        </div>
      </div>

      {/* 2. Desktop Circular Progress Meter (hidden on mobile) */}
      <div className="hidden md:flex flex-col items-center justify-center p-5 border border-theme bg-elevated-theme/30 rounded-2xl">
        <span className="font-mono text-[9px] uppercase tracking-widest text-secondary-theme mb-3">
          Intensity Score
        </span>

        {/* Circular SVG ring */}
        <div className="relative w-[110px] h-[110px]">
          <svg className="w-full h-full transform -rotate-95">
            {/* Background Circle */}
            <circle
              cx="55"
              cy="55"
              r={radius}
              className="stroke-primary-theme"
              strokeWidth="8"
              fill="transparent"
            />
            {/* Progress Circle animated on mount */}
            <motion.circle
              cx="55"
              cy="55"
              r={radius}
              stroke={stroke}
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
              strokeLinecap="round"
            />
          </svg>
          
          {/* Central Label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-mono font-black leading-none block ${text}`}>
              {animatedScore}
            </span>
            <span className="text-[10px] font-mono text-zinc-500 font-semibold uppercase tracking-widest mt-0.5">
              /10
            </span>
          </div>
        </div>

        <span className={`text-[11px] font-mono font-bold mt-3 uppercase tracking-wider ${text}`}>
          {label}
        </span>
      </div>
    </div>
  );
}
