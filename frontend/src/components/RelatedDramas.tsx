import React, { useEffect, useState } from "react";
import axios from "axios";
import { IDrama } from "../types";
import { Compass, ArrowRight } from "lucide-react";

interface RelatedDramasProps {
  id: string;
  onSelect: (drama: IDrama) => void;
}

export function RelatedDramas({ id, onSelect }: RelatedDramasProps) {
  const [related, setRelated] = useState<IDrama[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchRelated = async () => {
      setIsLoading(true);
      try {
        const res = await axios.get(`/api/drama/related/${id}`);
        setRelated(res.data);
      } catch (err) {
        console.error("Failed to load related items:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRelated();
  }, [id]);

  if (isLoading || related.length === 0) return null;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-0 mt-8 text-left select-none">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-7 h-7 rounded-lg bg-purple-500/15 flex items-center justify-center text-purple-400">
          <Compass size={14} />
        </div>
        <h3 className="font-mono text-sm uppercase tracking-wider text-zinc-500">
          Related
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {related.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelect(item)}
            className="bg-secondary-theme border border-theme hover:border-purple-500/20 hover:shadow shadow-purple-500/5 rounded-xl p-4 cursor-pointer theme-transition hover:translate-y-[-2px]"
          >
            <div className="flex items-center justify-between text-[10px] font-mono font-semibold text-secondary-theme uppercase">
              <span>{item.category}</span>
              <span className="text-zinc-500">{item.platform}</span>
            </div>

            <h4 className="font-sans font-bold text-xs text-primary-theme leading-snug mt-2 line-clamp-2 h-8">
              {item.title}
            </h4>

            <div className="mt-3 text-right">
              <span className="text-white text-[10px] font-mono leading-none bg-zinc-950 px-2 py-0.5 border border-zinc-800 rounded-full font-bold">
                {item.dramaScore}/10
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
