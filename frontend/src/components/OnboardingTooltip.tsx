import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, ArrowRight, ArrowLeft, X, Check } from "lucide-react";

interface OnboardingProps {
  onDismiss: () => void;
}

export function OnboardingTooltip({ onDismiss }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [isVisible, setIsVisible] = useState(false);

  // Read if already completed
  useEffect(() => {
    const isCompleted = localStorage.getItem("lorelab_onboarded") === "true";
    if (!isCompleted) {
      setIsVisible(true);
    }
  }, []);

  const handleNext = () => {
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem("lorelab_onboarded", "true");
    setIsVisible(false);
    onDismiss();
  };

  if (!isVisible) return null;

  const stepsData = [
    {
      title: "Step 1",
      text: "Paste content in the input area below.",
      accent: "from-red-500 to-orange-500"
    },
    {
      title: "Step 2",
      text: "Click Analyze to get the breakdown.",
      accent: "from-[#FF3B5C] to-purple-600"
    },
    {
      title: "Step 3",
      text: "Copy or download your result.",
      accent: "from-purple-600 to-indigo-500"
    }
  ];

  const active = stepsData[step - 1];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-md bg-secondary-theme border border-theme rounded-2xl p-6 relative overflow-hidden shadow-2xl text-left"
        >
          {/* Subtle cosmic vignette helper background */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#FF3B5C]/10 to-purple-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Close button */}
          <button 
            onClick={handleComplete}
            className="absolute top-4 right-4 p-1.5 rounded-lg border border-theme text-secondary-theme hover:bg-hover-theme hover:text-primary-theme cursor-pointer"
            title="Skip"
          >
            <X size={14} />
          </button>

          {/* Step icon with step number instead of emoji */}
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${active.accent} flex items-center justify-center text-white text-lg font-mono font-bold shadow-md shadow-red-500/5`}>
            {step}
          </div>

          <div className="mt-5 text-left">
            <h3 className="font-display font-extrabold text-lg text-primary-theme uppercase tracking-wide">
              {active.title}
            </h3>
            <p className="text-secondary-theme text-sm mt-3 leading-relaxed">
              {active.text}
            </p>
          </div>

          {/* Dots progression */}
          <div className="flex items-center gap-1.5 mt-8 mb-4">
            {[1, 2, 3].map((s) => (
              <span 
                key={s} 
                className={`h-1.5 rounded-full transition-all duration-300 ${s === step ? "w-6 bg-[#FF3B5C]" : "w-1.5 bg-zinc-700"}`} 
              />
            ))}
          </div>

          {/* Buttons navigation bar */}
          <div className="flex items-center justify-between mt-4">
            {step < 3 ? (
              <button
                onClick={handleComplete}
                className="text-xs text-secondary-theme font-semibold hover:text-primary-theme hover:underline cursor-pointer"
              >
                Skip
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              {step > 1 && (
                <button
                  onClick={handleBack}
                  className="px-3.5 py-2 rounded-xl border border-theme hover:bg-hover-theme text-xs font-bold text-primary-theme flex items-center gap-1 cursor-pointer transition-all"
                >
                  <ArrowLeft size={12} />
                  <span>Back</span>
                </button>
              )}

              <button
                onClick={handleNext}
                className="px-4 py-2.5 rounded-xl bg-[#FF3B5C] text-white text-xs font-bold flex items-center gap-1 shadow-lg cursor-pointer hover:bg-opacity-95 hover:scale-105 active:scale-95 transition-all"
              >
                <span>{step === 3 ? "Done" : "Next"}</span>
                {step === 3 ? <Check size={12} /> : <ArrowRight size={12} />}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
