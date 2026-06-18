import React from "react";
import { Compass, History, Atom } from "lucide-react";

interface NavbarProps {
  activeTab: "home" | "history";
  setActiveTab: (tab: "home" | "history") => void;
}

export function Navbar({ activeTab, setActiveTab }: NavbarProps) {

  return (
    <nav className="hidden md:flex items-center justify-between px-8 py-4 border-b border-theme bg-secondary-theme sticky top-0 z-40 backdrop-blur-md bg-opacity-70">
      <div 
        onClick={() => setActiveTab("home")} 
        className="cursor-pointer select-none group opacity-90 hover:opacity-100 transition-all flex items-center gap-3"
      >
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="group-hover:scale-105 transition-transform drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]">
          <path d="M16 2L30 9V23L16 30L2 23V9L16 2Z" fill="url(#paint0_linear)"/>
          <path d="M16 2L30 9V23L16 16V2Z" fill="url(#paint1_linear)"/>
          <path d="M16 30L2 23V9L16 16V30Z" fill="url(#paint2_linear)"/>
          <path d="M16 16L30 9L16 2L2 9L16 16Z" fill="url(#paint3_linear)"/>
          <defs>
            <linearGradient id="paint0_linear" x1="16" y1="2" x2="16" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff" stopOpacity="0.1"/>
              <stop offset="1" stopColor="#ffffff" stopOpacity="0"/>
            </linearGradient>
            <linearGradient id="paint1_linear" x1="23" y1="2" x2="23" y2="23" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff" stopOpacity="0.9"/>
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.1"/>
            </linearGradient>
            <linearGradient id="paint2_linear" x1="9" y1="9" x2="9" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff" stopOpacity="0.5"/>
              <stop offset="1" stopColor="#ffffff" stopOpacity="0"/>
            </linearGradient>
            <linearGradient id="paint3_linear" x1="16" y1="2" x2="16" y2="16" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff"/>
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.6"/>
            </linearGradient>
          </defs>
        </svg>
        <div className="flex items-center">
          <span className="font-sans font-bold text-2xl tracking-tight text-zinc-100">
            Lore
          </span>
          <span className="font-sans font-light text-2xl tracking-tight text-zinc-400">
            Lab
          </span>
        </div>
      </div>

      {/* Navigation links */}
      <div className="flex items-center gap-6 font-mono">
        <button
          onClick={() => setActiveTab("home")}
          className={`px-4 py-2 rounded-lg font-medium text-xs uppercase tracking-wider flex items-center gap-2 transition-all ${
            activeTab === "home"
              ? "bg-[#FF3B5C]/10 text-[#FF3B5C] border border-[#FF3B5C]/20"
              : "text-secondary-theme hover:bg-hover-theme"
          }`}
          title="Home"
        >
          <Compass size={16} />
          <span>Home</span>
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`px-4 py-2 rounded-lg font-medium text-xs uppercase tracking-wider flex items-center gap-2 transition-all ${
            activeTab === "history"
              ? "bg-[#FF3B5C]/10 text-[#FF3B5C] border border-[#FF3B5C]/20"
              : "text-secondary-theme hover:bg-hover-theme"
          }`}
          title="History"
        >
          <History size={16} />
          <span>History</span>
        </button>
      </div>

      {/* Actions / Balance placeholder */}
      <div className="w-[42px] h-[40px]"></div>
    </nav>
  );
}
