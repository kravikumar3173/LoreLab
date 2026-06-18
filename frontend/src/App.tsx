import React, { useState } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { Navbar } from "./components/Navbar";
import { BottomNav } from "./components/BottomNav";
import { Home } from "./pages/Home";
import { History } from "./pages/History";
import { IDrama } from "./types";
import { motion, AnimatePresence } from "motion/react";

function AppContent() {
  const [activeTab, setActiveTab] = useState<"home" | "history">("home");
  const [selectedDrama, setSelectedDrama] = useState<IDrama | null>(null);

  // Handler to load selected drama directly in home tab explainer card
  const handleSelectDrama = (drama: IDrama) => {
    // 1. Pivot tab to home
    setActiveTab("home");
    // 2. Clear then set selected to trigger active render animation
    setSelectedDrama(null);
    setTimeout(() => {
      setSelectedDrama(drama);
      // Wait for card render then scroll
      setTimeout(() => {
        document.getElementById("active-drama-container")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);
    }, 50);
  };

  return (
    <div className="min-h-screen bg-primary-theme text-primary-theme flex flex-col justify-between select-none relative">
      {/* Top Navbar — custom desktop view */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      {/* Main active container view block */}
      <main className="flex-1 w-full max-w-7xl mx-auto py-6 px-4 md:px-8 lg:px-12">
        <AnimatePresence mode="wait">
          {activeTab === "home" ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              {/* Home layout passing action trigger filters */}
              <Home 
                onSetActiveTab={setActiveTab} 
                initialSelectedDrama={selectedDrama}
                onClearInitialSelectedDrama={() => setSelectedDrama(null)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              <History 
                onSelectDrama={handleSelectDrama}
                onGoHome={() => setActiveTab("home")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile-only Persistent bottom navigation dock */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
