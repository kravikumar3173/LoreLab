import React, { useState, useEffect } from "react";
import { Users, ChevronUp, ChevronDown } from "lucide-react";

interface Person {
  name: string;
  role: string;
  side: string;
}

interface PeopleSectionProps {
  keyPeople: Person[];
}

// Generate premium matching background color hash based on string values
function stringToColorHash(str: string): string {
  if (!str) return "from-zinc-500 to-zinc-600";
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = [
    "from-red-500 to-orange-500",
    "from-blue-500 to-indigo-500",
    "from-purple-500 to-pink-500",
    "from-emerald-500 to-teal-500",
    "from-yellow-500 to-amber-600",
    "from-pink-500 to-rose-600"
  ];
  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

function getInitials(name: string): string {
  if (!name) return "?";
  const parts = name.split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

const cleanSideBadge = (side: string) => {
  const s = side?.toLowerCase() || "";
  if (s.includes("neutral")) return "Neutral";
  if (s.includes("side a") || s.includes("team a") || s.includes("a")) return "Side A";
  if (s.includes("side b") || s.includes("team b") || s.includes("b")) return "Side B";
  return side.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, "").trim();
};

const getSideBadgeClass = (side: string) => {
  const s = side?.toLowerCase() || "";
  if (s.includes("side a") || s.includes("a")) {
    return "bg-red-500/10 text-red-500 border-red-500/20";
  }
  if (s.includes("side b") || s.includes("b")) {
    return "bg-blue-500/10 text-blue-400 border-blue-500/20";
  }
  if (s.includes("neutral")) {
    return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
  }
  return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
};

function PersonCard({ person }: { person: Person }) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function fetchImage() {
      try {
        const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(person.name)}&prop=pageimages&format=json&pithumbsize=200&origin=*`);
        const data = await res.json();
        const pages = data.query?.pages;
        if (pages) {
          const pageId = Object.keys(pages)[0];
          const page = pages[pageId] as any;
          if (page.thumbnail?.source && isMounted) {
            setImageUrl(page.thumbnail.source);
          }
        }
      } catch (err) {
        console.error("Failed to fetch image for", person.name, err);
      }
    }
    if (person.name) {
      fetchImage();
    }
    return () => { isMounted = false; };
  }, [person.name]);

  const bgGradient = stringToColorHash(person.name);

  return (
    <div className="p-4 bg-elevated-theme/20 border border-theme/40 rounded-xl flex items-center gap-4 hover:shadow-md transition-shadow">
      {/* Image or Color based Initials Avatar */}
      {imageUrl && !imageError ? (
        <img 
          src={imageUrl} 
          alt={person.name} 
          onError={() => setImageError(true)}
          className="w-12 h-12 rounded-xl object-cover shadow-md flex-shrink-0 border border-theme/50"
        />
      ) : (
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${bgGradient} flex items-center justify-center text-white font-bold tracking-wide shadow-md flex-shrink-0 text-sm`}>
          {getInitials(person.name)}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-primary-theme truncate block leading-tight">
          {person.name}
        </p>
        <p className="text-xs text-secondary-theme font-medium mt-0.5 truncate leading-none">
          {person.role}
        </p>
        
        {/* Role / Side badge */}
        <div className="mt-2.5 flex">
          <span className={`px-2 py-0.5 rounded-full border text-[9px] font-mono font-semibold uppercase tracking-wider block ${getSideBadgeClass(person.side)}`}>
            {cleanSideBadge(person.side)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function PeopleSection({ keyPeople }: PeopleSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!keyPeople || keyPeople.length === 0) return null;

  return (
    <div className="border border-theme rounded-xl overflow-hidden bg-secondary-theme backdrop-blur-sm mt-5">
      {/* Dynamic heading toggles */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-elevated-theme/30 cursor-pointer md:cursor-default"
      >
        <div className="flex items-center gap-2">
          <Users size={16} strokeWidth={1.5} className="text-zinc-400" />
          <span className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-zinc-400">
            People Involved
          </span>
        </div>
        
        <div className="md:hidden text-secondary-theme">
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      <div className={`md:block ${isOpen ? "block" : "hidden"}`}>
        <div className="p-5 md:p-6 text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {keyPeople.map((person, index) => (
              <div key={index}>
                <PersonCard person={person} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
