import React, { useState } from "react";
import { useHistory } from "../hooks/useHistory";
import { IDrama } from "../types";
import { Trash2, ExternalLink, Calendar, Filter, AlertTriangle } from "lucide-react";
import { formatRelativeTime } from "../utils/formatters";
import { EmptyState } from "../components/EmptyState";
import { PlatformBadge } from "../components/PlatformBadge";
import { SentimentBadge } from "../components/SentimentBadge";

const CATEGORIES = [
  "All",
  "Gaming",
  "Music",
  "Influencer",
  "Sports",
  "Politics",
  "Tech",
  "Celebrity",
  "Relationships",
  "Other",
];

interface HistoryProps {
  onSelectDrama: (drama: IDrama) => void;
  onGoHome: () => void;
}

export function History({ onSelectDrama, onGoHome }: HistoryProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showPurgeConfirm, setShowPurgeConfirm] = useState(false);
  const { dramas, isLoading, hasMore, total, loadMore, deleteDrama, clearAllHistory } = useHistory(selectedCategory);

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 text-left text-primary-theme pb-24 md:pb-12 select-none">
      
      {/* Header logs description & actions */}
      <div className="mb-8 border-b border-theme/40 pb-5 flex items-center justify-between">
        <div>
          <h2 className="font-mono text-sm uppercase tracking-wider text-zinc-500">
            History
          </h2>
          <p className="text-secondary-theme text-sm mt-1.5 leading-none">
            {total} record{total !== 1 ? "s" : ""} in this directory.
          </p>
        </div>
        
        {total > 0 && (
          <button
            onClick={() => setShowPurgeConfirm(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 cursor-pointer font-bold text-xs font-mono transition-colors uppercase tracking-wider"
          >
            <Trash2 size={14} />
            Purge All
          </button>
        )}
      </div>

      {/* Category Horizontal Filter bar */}
      <div className="flex items-center gap-2 mb-6">
        <Filter size={14} className="text-zinc-500" />
        <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest block font-bold">Category filter:</span>
      </div>
      
      <div className="flex gap-2 overflow-x-auto pb-4 mb-2 scrollbar-none snap-x touch-pan-x">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`flex-shrink-0 snap-center px-4 py-2 rounded-xl text-xs font-semibold select-none cursor-pointer transition-all border ${
              selectedCategory === cat
                ? "bg-[#FF3B5C] text-white border-[#FF3B5C]"
                : "bg-secondary-theme text-secondary-theme border-theme hover:bg-hover-theme hover:text-primary-theme"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Content grid boards */}
      {isLoading && dramas.length === 0 ? (
        // Loading card array Skeletons
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-6 animate-pulse">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="w-full h-[250px] bg-secondary-theme rounded-2xl border border-theme" />
          ))}
        </div>
      ) : dramas.length === 0 ? (
        <EmptyState onGoHome={onGoHome} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-2">
          {dramas.map((item) => (
            <div
              key={item.id}
              className="bg-secondary-theme border border-theme hover:border-red-500/20 hover:shadow-lg rounded-2xl p-5 flex flex-col justify-between group h-[250px] transition-all duration-300 hover:translate-y-[-2px]"
            >
              <div>
                {/* Header segment badges */}
                <div className="flex items-center justify-between mb-3.5 text-[10px] font-mono leading-none font-bold">
                  <span className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-[#FF3B5C]/15 rounded-full px-2.5 py-1 text-[#FF3B5C] uppercase block">
                    {item.category}
                  </span>
                  <span className="text-zinc-500">{item.platform}</span>
                </div>

                {/* Card title linking back as view */}
                <h3 
                  onClick={() => onSelectDrama(item)}
                  className="font-display font-extrabold text-base text-primary-theme group-hover:text-[#FF3B5C] leading-snug cursor-pointer line-clamp-2 h-12 uppercase"
                >
                  {item.title}
                </h3>

                {/* Score & Sentiment badges */}
                <div className="flex items-center gap-2 mt-4 font-mono">
                  <div className="px-2 py-0.5 bg-zinc-950 font-mono text-[10px] font-bold text-zinc-400 rounded-full border border-theme">
                    Severity: {item.dramaScore}
                  </div>
                  <span className="text-zinc-600 font-normal">|</span>
                  <span className="text-xs text-secondary-theme font-semibold block uppercase tracking-wide truncate max-w-[120px]">
                    {item.sentiment}
                  </span>
                </div>
              </div>

              {/* Bottom bar calendar and delete purger actions */}
              <div className="pt-3 border-t border-theme/40 flex items-center justify-between text-xs mt-4">
                <span className="text-zinc-500 font-mono text-[11px] flex items-center gap-1">
                  <Calendar size={12} />
                  {formatRelativeTime(item.createdAt)}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => deleteDrama(item.id)}
                    className="p-1.5 rounded-lg border border-theme text-zinc-500 hover:text-red-500 hover:bg-red-500/5 cursor-pointer transition-colors"
                    title="Purge analysis from registry"
                  >
                    <Trash2 size={13} />
                  </button>
                  
                  <button
                    onClick={() => onSelectDrama(item)}
                    className="p-1.5 rounded-lg border border-theme text-[#FF3B5C] bg-[#FF3B5C]/5 hover:bg-[#FF3B5C]/10 cursor-pointer transition-all flex items-center gap-1 font-bold text-[10px] font-mono whitespace-nowrap"
                  >
                    <ExternalLink size={11} />
                    <span>View Explainer</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Load More Pagination / Infinite Scroll Target */}
      {hasMore && (
        <div className="flex justify-center mt-12 mb-8">
          <button
            ref={(node) => {
              if (!node) return;
              const observer = new IntersectionObserver(
                (entries) => {
                  if (entries[0].isIntersecting && !isLoading) {
                    loadMore();
                  }
                },
                { threshold: 0.5 }
              );
              observer.observe(node);
              return () => observer.disconnect();
            }}
            onClick={loadMore}
            disabled={isLoading}
            className="px-6 py-3 rounded-xl border border-[#FF3B5C]/20 text-primary-theme bg-secondary-theme font-bold text-xs font-mono tracking-wider uppercase flex items-center gap-2 transition-all opacity-50"
          >
            {isLoading ? (
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : null}
            <span>{isLoading ? "Loading more drama..." : "Scroll to load more"}</span>
          </button>
        </div>
      )}

      {/* Purge Confirmation Modal */}
      {showPurgeConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-secondary-theme border border-red-500/30 rounded-2xl p-6 max-w-sm w-full shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 text-red-500 mb-4">
              <AlertTriangle size={24} />
              <h3 className="font-display font-bold text-xl uppercase">Purge All History?</h3>
            </div>
            <p className="text-zinc-300 text-sm mb-6 leading-relaxed">
              Are you sure you want to completely purge ALL history? This action is irreversible and will delete all stored drama analyses.
            </p>
            <div className="flex gap-3 justify-end font-mono text-xs font-bold uppercase tracking-wider">
              <button
                onClick={() => setShowPurgeConfirm(false)}
                className="px-4 py-2 rounded-xl border border-theme text-secondary-theme hover:bg-hover-theme hover:text-primary-theme transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  clearAllHistory();
                  setShowPurgeConfirm(false);
                }}
                className="px-4 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20 cursor-pointer"
              >
                Confirm Purge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
