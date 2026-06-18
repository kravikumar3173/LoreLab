import React from "react";
import { IDrama } from "../types";
import { motion } from "motion/react";
import { TimelineSection } from "./TimelineSection";
import { PeopleSection } from "./PeopleSection";
import { SidesSection } from "./SidesSection";
import { VerdictSection } from "./VerdictSection";
import { DramaScore } from "./DramaScore";
import { SentimentBadge } from "./SentimentBadge";
import { PlatformBadge } from "./PlatformBadge";
import { ShareCard } from "./ShareCard";
import { ContentWarning } from "./ContentWarning";
import { AudioReader } from "./AudioReader";
import { AlertTriangle } from "lucide-react";

interface DramaCardProps {
  drama: IDrama;
  onDelete?: (id: string) => void;
  onClear?: () => void;
}

export function DramaCard({ drama, onDelete, onClear }: DramaCardProps) {
  if (!drama) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-5xl mx-auto px-4 md:px-0 mt-8 text-left relative"
    >
      {/* Content Warning Blur Gatekeeper */}
      <ContentWarning isSensitive={drama.isSensitive}>
        
        {/* Main results board card */}
        <div 
          id={`drama-card-container-${drama.id}`}
          className="bg-secondary-theme border border-theme rounded-2xl p-6 md:p-8 hover:shadow-[#FF3B5C]/3 transition-all relative"
        >
          
          {/* Top category, platform and absolute clear action button */}
          <div className="flex items-center justify-between border-b border-theme/40 pb-4 mb-5">
            <div className="flex items-center gap-2 flex-wrap text-xs font-semibold uppercase">
              <span className="bg-gradient-to-r from-red-500/10 to-purple-600/10 text-[#FF3B5C] border border-[#FF3B5C]/20 px-2.5 py-1 rounded-full font-mono tracking-wider font-bold">
                {drama.category}
              </span>
              <PlatformBadge platform={drama.platform} />
            </div>
          </div>

          {/* Fallback Mode Alert Banner */}
          {drama.isOfflineFallback && (
            <div className="mb-5 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3">
              <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
              <div className="flex-1">
                <h4 className="font-bold text-xs text-amber-500 uppercase tracking-wider font-mono">
                  Offline Fallback Engine Active
                </h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Could not reach the Groq AI API. This response was generated locally using our intelligent offline heuristic backup parser.
                </p>
              </div>
            </div>
          )}

          {/* Headline display */}
          <h2 className="font-display font-extrabold text-2xl md:text-3.5xl text-primary-theme leading-tight tracking-tight uppercase">
            {drama.title}
          </h2>

          {/* Origin paragraph */}
          <div className="p-4 bg-elevated-theme/30 border border-theme/40 rounded-xl mt-5 text-left">
            <div className="flex flex-wrap items-center justify-between gap-y-3 gap-x-2 mb-3">
              <span className="font-mono text-[9px] uppercase tracking-widest text-[#FF3B5C]/80 font-bold block w-full sm:w-auto">
                Root Origin Context
              </span>
              <div className="w-full sm:w-auto flex justify-start sm:justify-end">
                <AudioReader dramaId={drama.id} />
              </div>
            </div>
            <p className="text-sm md:text-base text-zinc-300 font-normal leading-relaxed">
              {drama.origin}
            </p>
          </div>

          {/* Grid Layout: Responsive splitting */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6">
            
            {/* Split A: Timelines and perspectives (Left) */}
            <div className="md:col-span-8 flex flex-col gap-5">
              <TimelineSection timeline={drama.timeline} />
              <SidesSection sides={drama.sides} />
            </div>

            {/* Split B: Score and Actors (Right) */}
            <div className="md:col-span-4 flex flex-col gap-5">
              <DramaScore score={drama.dramaScore} />
              <div className="flex justify-center flex-wrap gap-2 md:justify-start">
                <div className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block w-full text-center md:text-left">
                  Sentiment Badge
                </div>
                <SentimentBadge sentiment={drama.sentiment} />
              </div>
            </div>
            
          </div>

          {/* Verdict full width section */}
          <div className="mt-5">
            <VerdictSection verdict={drama.verdict} />
            <PeopleSection keyPeople={drama.keyPeople} />
          </div>

          {/* Share widgets */}
          <ShareCard drama={drama} />

        </div>
      </ContentWarning>
    </motion.div>
  );
}
