import React from "react";
import { Compass, History } from "lucide-react";

interface BottomNavProps {
  activeTab: "home" | "history";
  setActiveTab: (tab: "home" | "history") => void;
}

export function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-[56px] bg-secondary-theme border-t border-theme backdrop-blur-lg bg-opacity-80 flex items-center justify-around z-40 select-none pb-safe">
      <button
        onClick={() => setActiveTab("home")}
        className={`flex flex-col items-center justify-center h-full w-full transition-all relative ${
          activeTab === "home" ? "text-[#FF3B5C]" : "text-secondary-theme"
        }`}
      >
        <Compass size={20} className={activeTab === "home" ? "scale-110" : ""} />
        <span className="text-[10px] font-medium mt-0.5 font-sans">Home</span>
        {activeTab === "home" && (
          <span className="absolute bottom-1 w-5 h-[2px] bg-[#FF3B5C] rounded-full" />
        )}
      </button>

      <button
        onClick={() => setActiveTab("history")}
        className={`flex flex-col items-center justify-center h-full w-full transition-all relative ${
          activeTab === "history" ? "text-[#FF3B5C]" : "text-secondary-theme"
        }`}
      >
        <History size={20} className={activeTab === "history" ? "scale-110" : ""} />
        <span className="text-[10px] font-medium mt-0.5 font-sans">History</span>
        {activeTab === "history" && (
          <span className="absolute bottom-1 w-5 h-[2px] bg-[#FF3B5C] rounded-full" />
        )}
      </button>
    </nav>
  );
}
