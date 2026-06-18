import React from "react";
import { InputZone } from "../components/InputZone";
import { DramaCardSkeleton } from "../components/DramaCardSkeleton";
import { DramaCard } from "../components/DramaCard";
import { RelatedDramas } from "../components/RelatedDramas";
import { TrendingDramas } from "../components/TrendingDramas";
import { OnboardingTooltip } from "../components/OnboardingTooltip";
import { useDrama } from "../hooks/useDrama";
import { motion } from "motion/react";
import { IDrama } from "../types";

interface HomeProps {
  onSetActiveTab: (tab: "home" | "history") => void;
  initialSelectedDrama?: IDrama | null;
  onClearInitialSelectedDrama?: () => void;
}

export function Home({ onSetActiveTab, initialSelectedDrama, onClearInitialSelectedDrama }: HomeProps) {
  const {
    isLoading,
    result,
    analyzeDrama,
    clearResult,
    setResult,
  } = useDrama();

  // Handle selected drama from History page
  React.useEffect(() => {
    if (initialSelectedDrama) {
      setResult(initialSelectedDrama);
      if (onClearInitialSelectedDrama) {
        onClearInitialSelectedDrama();
      }

      setTimeout(() => {
        document.getElementById("active-drama-container")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);
    }
  }, [initialSelectedDrama, onClearInitialSelectedDrama]);

  const handleSelectDrama = (drama: IDrama) => {
    setResult(drama);
    // Scroll smoothly to active card
    setTimeout(() => {
      document.getElementById("active-drama-container")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  return (
    <div className="flex-1 pb-24 md:pb-12 text-center text-primary-theme">
      {/* Onboarding Tooltip Manager */}
      <OnboardingTooltip onDismiss={() => {}} />

      {/* Hero Header */}
      <section className="pt-8 pb-4 px-4 w-full max-w-5xl mx-auto flex flex-col gap-3.5 select-none md:pt-14 md:pb-8">

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="font-display font-black text-3xl sm:text-5xl lg:text-6.5xl leading-[1.1] tracking-tight uppercase"
        >
          <span className="bg-gradient-to-r from-red-500 via-[#FF3B5C] to-purple-600 bg-clip-text text-transparent">
            Instant Clarity on Internet Drama
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-secondary-theme text-sm md:text-base max-w-xl mx-auto leading-relaxed mt-1"
        >
          Paste any social media content and get a structured breakdown — timeline, key people, arguments, and an AI verdict.
        </motion.p>
      </section>

      {/* Main Core interactive loops */}
      <InputZone onAnalyze={analyzeDrama} isLoading={isLoading} />

      {/* Progressing Loader Skeletons */}
      {isLoading && <DramaCardSkeleton />}

      {/* Structured results card */}
      {result && !isLoading && (
        <div id="active-drama-container" className="scroll-mt-20">
          <DramaCard drama={result} onClear={clearResult} />
          <RelatedDramas id={result.id} onSelect={handleSelectDrama} />
        </div>
      )}

      {/* Trending panel underneath */}
      <TrendingDramas onSelect={handleSelectDrama} />
    </div>

  );
}
