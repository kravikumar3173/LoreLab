import React, { useState } from "react";
import { Download, Clipboard, Check, Atom } from "lucide-react";
import { IDrama } from "../types";
import { shareAsImage } from "../utils/shareAsImage";


interface ShareCardProps {
  drama: IDrama;
}

export function ShareCard({ drama }: ShareCardProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Compile standard formatted text output for copy/sharing
  const compileShareText = () => {
    const timelineBullets = drama.timeline
      .map((item) => `• ${item}`)
      .join("\n");

    return `━━━━━━━━━━━━━━━━━━━━━
${drama.title.toUpperCase()}
Intensity Score: ${drama.dramaScore}/10 (${drama.category})
Sentiment: ${drama.sentiment.toUpperCase()}

Timeline:
${timelineBullets}

Verdict:
"${drama.verdict}"

Context Engine
━━━━━━━━━━━━━━━━━━━━━`;
  };

  const handleCopyText = async () => {
    try {
      const shareText = compileShareText();
      await navigator.clipboard.writeText(shareText);
      setIsCopied(true);

      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Clipboard write error:", err);

    }
  };

  const handleDownloadImage = async () => {
    setIsDownloading(true);

    try {
      await shareAsImage(`lorelab-hidden-ig-card-${drama.id}`, `lorelab-breakdown-${drama.id}.png`);

    } catch (err) {
      console.error("Canvas export error:", err);

    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mt-6 font-mono text-xs">
        {/* Copy text share button */}
        <button
          onClick={handleCopyText}
          className="w-full sm:w-auto px-5 py-3 rounded-xl border border-theme hover:border-[#FF3B5C]/35 bg-secondary-theme text-primary-theme hover:bg-hover-theme text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all text-center"
        >
          {isCopied ? <Check size={16} className="text-emerald-500" /> : <Clipboard size={16} />}
          <span>{isCopied ? "Copied!" : "Copy Breakdown"}</span>
        </button>

        {/* Export PNG download button */}
        <button
          onClick={handleDownloadImage}
          disabled={isDownloading}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF3B5C]/10 to-purple-600/10 border border-[#FF3B5C]/30 text-primary-theme hover:bg-hover-theme hover:scale-[1.01] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all text-center"
        >
          {isDownloading ? (
            <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            <Download size={16} className="text-[#FF3B5C]" />
          )}
          <span>{isDownloading ? "Generating..." : "Download"}</span>
        </button>
      </div>

      {/* =======================================================
          HIDDEN INSTAGRAM-READY CARD (1080x1080)
          Renders absolute off-screen for html2canvas compilation
          ======================================================= */}
      <div className="absolute overflow-hidden pointer-events-none select-none z-[-9999]" style={{ left: "-9999px", top: "-9999px" }}>
        <div 
          id={`lorelab-hidden-ig-card-${drama.id}`} 
          className="w-[1080px] h-[1080px] bg-[#0A0A0F] text-white p-14 flex flex-col justify-between relative border border-zinc-800"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {/* Subtle cosmic vignette layout backplate */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,59,92,0.14)_0%,rgba(168,85,247,0.08)_40%,transparent_80%)]" />

          {/* Top Info section */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-3 opacity-90">
              <svg width="40" height="40" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 2L30 9V23L16 30L2 23V9L16 2Z" fill="url(#paint0_linear_share)"/>
                <path d="M16 2L30 9V23L16 16V2Z" fill="url(#paint1_linear_share)"/>
                <path d="M16 30L2 23V9L16 16V30Z" fill="url(#paint2_linear_share)"/>
                <path d="M16 16L30 9L16 2L2 9L16 16Z" fill="url(#paint3_linear_share)"/>
                <defs>
                  <linearGradient id="paint0_linear_share" x1="16" y1="2" x2="16" y2="30" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#ffffff" stopOpacity="0.1"/>
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0"/>
                  </linearGradient>
                  <linearGradient id="paint1_linear_share" x1="23" y1="2" x2="23" y2="23" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#ffffff" stopOpacity="0.9"/>
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0.1"/>
                  </linearGradient>
                  <linearGradient id="paint2_linear_share" x1="9" y1="9" x2="9" y2="30" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#ffffff" stopOpacity="0.5"/>
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0"/>
                  </linearGradient>
                  <linearGradient id="paint3_linear_share" x1="16" y1="2" x2="16" y2="16" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#ffffff"/>
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0.6"/>
                  </linearGradient>
                </defs>
              </svg>
              <div className="flex items-center">
                <span className="font-sans font-bold text-4xl tracking-tight text-zinc-100 block leading-none">
                  Lore
                </span>
                <span className="font-sans font-light text-4xl tracking-tight text-zinc-400 block leading-none">
                  Lab
                </span>
              </div>
            </div>
            
            <div className="px-4 py-1.5 bg-zinc-900 border border-zinc-800 rounded-full font-mono text-xs text-zinc-400 font-semibold uppercase tracking-widest">
              {drama.category}
            </div>
          </div>

          {/* Middle Content section (Spacious title and score) */}
          <div className="relative z-10 my-auto text-left flex flex-col gap-8">
            <div className="font-mono">
              <span className="font-mono text-xs text-[#FF3B5C] font-semibold tracking-widest uppercase">
                Trending Explainer
              </span>
              <h2 className="font-sans font-extrabold text-5xl text-white tracking-tight mt-2 leading-tight max-w-[850px]">
                {drama.title}
              </h2>
            </div>

            {/* Score Showcase */}
            <div className="flex items-center gap-8 font-mono">
              <div className="flex flex-col">
                <span className="font-mono text-xs text-zinc-500 uppercase tracking-widest">
                  Intensity Score
                </span>
                <span className="text-7xl font-mono font-black text-[#FF3B5C] mt-1">
                  {drama.dramaScore}/10
                </span>
              </div>
              <div className="w-[1px] h-16 bg-zinc-800" />
              <div className="flex flex-col max-w-[450px]">
                <span className="font-mono text-xs text-zinc-500 uppercase tracking-widest">
                  Sentiment
                </span>
                <span className="text-2xl font-bold text-zinc-300 mt-2 block uppercase">
                  {drama.sentiment}
                </span>
              </div>
            </div>

            {/* Verdict Quote Box */}
            <div className="border-l-4 border-[#A855F7] bg-purple-500/[0.03] p-6 rounded-r-xl border border-zinc-800/60 max-w-[900px] font-mono">
              <span className="font-mono text-[9px] font-bold text-[#A855F7] tracking-wider uppercase block">
                Neutral Verdict
              </span>
              <p className="font-sans text-lg text-zinc-300 font-medium italic mt-2 leading-relaxed">
                "{drama.verdict}"
              </p>
            </div>
          </div>

          {/* Bottom Branding section */}
          <div className="relative z-10 border-t border-zinc-900 pt-8 flex items-center justify-between text-zinc-500 font-mono text-xs">
            <span>CONTEXT ENGINE</span>
            <span>{new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
