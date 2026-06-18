import React, { useState } from "react";
import { ShieldAlert, Eye } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ContentWarningProps {
  isSensitive: boolean;
  children: React.ReactNode;
}

export function ContentWarning({ isSensitive, children }: ContentWarningProps) {
  // Read if user has previously authorized viewing sensitive content
  const [hasConsented, setHasConsented] = useState(() => {
    if (!isSensitive) return true;
    const sessionOverride = sessionStorage.getItem("lorelab_warning_dismissed");
    return sessionOverride === "true";
  });

  const handleDismiss = () => {
    setHasConsented(true);
    sessionStorage.setItem("lorelab_warning_dismissed", "true");
  };

  if (!isSensitive || hasConsented) {
    return <>{children}</>;
  }

  return (
    <div className="relative w-full rounded-2xl overflow-hidden min-h-[400px]">
      {/* Blurred background wrapper */}
      <div className="blur-xl select-none pointer-events-none opacity-20 filter saturate-50">
        {children}
      </div>

      {/* Content shielding card overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20 rounded-2xl border border-red-500/20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-md flex flex-col items-center gap-4"
        >
          {/* Pulsing red Alert shield node */}
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 animate-pulse">
            <ShieldAlert size={28} />
          </div>

          <div>
            <h3 className="font-mono text-sm uppercase tracking-wider text-rose-500">
              Sensitive Content
            </h3>
            <p className="text-secondary-theme text-sm mt-2.5 leading-relaxed">
              This drama contains potentially distressing topics, harassing interactions, doxxing elements, or explicit screenshots. Viewer discretion is advised.
            </p>
          </div>

          <button
            onClick={handleDismiss}
            className="mt-4 px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white font-semibold text-xs tracking-wider uppercase flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg shadow-red-500/10 cursor-pointer"
          >
            <Eye size={16} />
            <span>Reveal Content</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
