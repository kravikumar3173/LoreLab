import React, { useEffect, useState } from "react";
import axios from "axios";
import { IDrama } from "../types";
import { Compass, ArrowRight } from "lucide-react";

interface TrendingDramasProps {
  onSelect: (drama: IDrama) => void;
}

export function TrendingDramas({ onSelect }: TrendingDramasProps) {
  const [trends, setTrends] = useState<IDrama[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchTrends = async () => {
      setIsLoading(true);
      try {
        const res = await axios.get("/api/drama/trending");
        setTrends(res.data);
      } catch (err) {
        console.error("Failed to load trending items:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTrends();
  }, []);

  if (isLoading || trends.length === 0) return null;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-0 mt-12 text-left select-none">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-7 h-7 rounded-lg bg-zinc-500/15 flex items-center justify-center text-zinc-400">
          <Compass size={15} />
        </div>
        <h3 className="font-mono text-sm uppercase tracking-wider text-zinc-500">
          Trending
        </h3>
      </div>

      {/* Grid of trending cards: scrollable on mobile, bento grid layout on desktop */}
      <div className="flex gap-4 md:grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 overflow-x-auto pb-4 md:pb-0 scrollbar-none snap-x touch-pan-x">
        {trends.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelect(item)}
            className="flex-shrink-0 w-64 md:w-auto snap-center bg-secondary-theme border border-theme hover:border-[#FF3B5C]/30 hover:shadow-lg rounded-xl p-5 cursor-pointer theme-transition hover:translate-y-[-3px]"
          >
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 bg-zinc-950 font-mono text-[9px] text-[#FF3B5C] border border-[#FF3B5C]/15 rounded-full font-bold uppercase tracking-wider block">
                {item.category}
              </span>
              
              <div className="flex items-center gap-1 font-mono text-[10px] font-bold text-zinc-400 bg-zinc-800/10 px-2 py-0.5 border border-theme rounded-full">
                <span>{Number(item.dramaScore || 0).toFixed(0)}</span>
              </div>
            </div>

            <h4 className="font-sans font-bold text-sm text-primary-theme leading-snug mt-3 line-clamp-2 h-10">
              {item.title}
            </h4>

            {/* View again button helper */}
            <div className="mt-4 pt-3 border-t border-theme/40 flex items-center justify-between text-[11px] font-mono font-medium text-secondary-theme">
              <span className="truncate max-w-[120px]">{item.platform}</span>
              <span className="text-[#FF3B5C] flex items-center gap-0.5 font-bold group">
                <span>View</span>
                <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
