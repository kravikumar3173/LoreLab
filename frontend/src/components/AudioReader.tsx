import React, { useState, useEffect, useCallback } from "react";
import { Play, Square, Pause, Loader2, Globe } from "lucide-react";
import axios from "axios";

interface AudioReaderProps {
  dramaId: string;
}

const LANGUAGES = [
  { code: "en-IN", name: "English" },
  { code: "hi-IN", name: "Hindi" },
  { code: "te-IN", name: "Telugu" },
  { code: "ta-IN", name: "Tamil" },
  { code: "ml-IN", name: "Malayalam" },
  { code: "kn-IN", name: "Kannada" },
  { code: "bn-IN", name: "Bengali" },
  { code: "mr-IN", name: "Marathi" }
];

export function AudioReader({ dramaId }: AudioReaderProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [availableLanguages, setAvailableLanguages] = useState(LANGUAGES.slice(0, 1));
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [cachedSummaries, setCachedSummaries] = useState<Record<string, string>>({});

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setIsSupported(false);
      return;
    }

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const supported = LANGUAGES.filter(lang => 
          voices.some(v => v.lang.startsWith(lang.code.split('-')[0]))
        );
        
        if (supported.length > 0) {
          setAvailableLanguages(supported);
          // If current selected language is not supported, reset to the first supported one
          setLanguage(prev => supported.find(s => s.code === prev.code) || supported[0]);
        }
      }
    };

    loadVoices();
    // Chrome requires this event to load voices asynchronously
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  const chunksRef = React.useRef<string[]>([]);
  const currentChunkRef = React.useRef<number>(0);
  const currentCharIndexRef = React.useRef<number>(0);
  const currentLangRef = React.useRef<string>("en-US");

  const playFromCurrentChunk = useCallback(() => {
    if (currentChunkRef.current >= chunksRef.current.length) {
      setIsPlaying(false);
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel();
    
    const chunk = chunksRef.current[currentChunkRef.current];
    // Slice the string from exactly where we paused last time!
    const remainingText = chunk.substring(currentCharIndexRef.current).trim();
    
    if (!remainingText) {
      // If we somehow paused at the very end of a chunk, move to next
      currentChunkRef.current++;
      currentCharIndexRef.current = 0;
      playFromCurrentChunk();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(remainingText);
    
    const voices = window.speechSynthesis.getVoices();
    const targetVoice = voices.find(v => v.lang.startsWith(currentLangRef.current.split('-')[0])) || voices.find(v => v.default);
    
    if (targetVoice) utterance.voice = targetVoice;
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.lang = currentLangRef.current;

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onboundary = (e) => {
      // Track exactly what character index is being spoken relative to the remainingText
      if (e.name === "word") {
        currentCharIndexRef.current += e.charLength || 5; 
      }
    };

    utterance.onend = () => {
      // Move to next chunk on natural finish
      currentChunkRef.current++;
      currentCharIndexRef.current = 0; // Reset for next chunk
      
      if (currentChunkRef.current < chunksRef.current.length) {
        playFromCurrentChunk();
      } else {
        setIsPlaying(false);
        setIsPaused(false);
      }
    };

    utterance.onerror = (e) => {
      console.error("SpeechSynthesis error on chunk:", e);
      if (e.error === 'canceled' || e.error === 'interrupted') {
        // Paused/stopped intentionally, do not proceed to next chunk
      } else {
        // Real error, skip to next chunk
        currentChunkRef.current++;
        currentCharIndexRef.current = 0;
        playFromCurrentChunk();
      }
    };

    window.speechSynthesis.speak(utterance);
  }, []);

  const speakText = useCallback((textToSpeak: string, langCode: string) => {
    window.speechSynthesis.cancel();
    
    // Create sentences
    const chunks = textToSpeak.match(/[^.!?\n]+[.!?\n]*/g)?.map(c => c.trim()).filter(c => c.length > 0) || [textToSpeak];
    
    chunksRef.current = chunks;
    currentChunkRef.current = 0;
    currentCharIndexRef.current = 0;
    currentLangRef.current = langCode;

    playFromCurrentChunk();
  }, [playFromCurrentChunk]);

  const handlePlay = useCallback(async () => {
    if (!window.speechSynthesis) return;

    if (isPaused) {
      // Resume from exact character by playing the updated substring
      playFromCurrentChunk();
      return;
    }

    const cached = cachedSummaries[language.code];
    if (cached) {
      speakText(cached, language.code);
      return;
    }

    setIsFetching(true);
    try {
      const response = await axios.post("/api/drama/audio-summary", {
        id: dramaId,
        language: language.name
      });
      const summary = response.data.summary;
      setCachedSummaries(prev => ({ ...prev, [language.code]: summary }));
      speakText(summary, language.code);
    } catch (err) {
      console.error("Failed to fetch audio summary:", err);
      speakText("Failed to load summary.", "en-US");
    } finally {
      setIsFetching(false);
    }
  }, [dramaId, language, isPaused, cachedSummaries, speakText, playFromCurrentChunk]);

  const handlePause = useCallback(() => {
    if (window.speechSynthesis) {
      // Hard cancel the engine (bypasses broken native pause/resume)
      window.speechSynthesis.cancel();
      setIsPaused(true);
      setIsPlaying(false);
    }
  }, []);

  const handleStop = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      currentChunkRef.current = chunksRef.current.length;
      currentCharIndexRef.current = 0;
      setIsPlaying(false);
      setIsPaused(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!isSupported) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Language Selector */}
      <div className="relative group">
        <div className="flex items-center gap-1 px-2 py-1 bg-elevated-theme/50 border border-theme rounded-lg text-[10px] uppercase font-mono text-zinc-400 cursor-pointer hover:bg-elevated-theme transition-colors">
          <Globe size={10} />
          {language.name.substring(0, 3)}
        </div>
        <div className="absolute top-full right-0 mt-1 hidden group-hover:flex flex-col bg-secondary-theme border border-theme rounded-lg p-1 shadow-xl z-50 min-w-[100px] max-h-48 overflow-y-auto scrollbar-hide">
          {availableLanguages.map(lang => (
            <button
              key={lang.code}
              onClick={() => {
                setLanguage(lang);
                if (isPlaying || isPaused) handleStop();
              }}
              className={`text-left px-2 py-1.5 rounded text-[10px] uppercase font-mono font-bold transition-colors ${
                language.code === lang.code ? "bg-[#FF3B5C]/10 text-[#FF3B5C]" : "text-zinc-400 hover:bg-hover-theme hover:text-zinc-200"
              }`}
            >
              {lang.name}
            </button>
          ))}
        </div>
      </div>

      {isFetching ? (
        <div className="flex items-center gap-1.5 px-3 py-1 bg-[#FF3B5C]/10 text-[#FF3B5C] border border-[#FF3B5C]/30 rounded-lg text-[10px] uppercase font-mono font-bold">
          <Loader2 size={12} className="animate-spin" />
          Thinking...
        </div>
      ) : !isPlaying ? (
        <button
          onClick={handlePlay}
          className="flex items-center gap-1.5 px-3 py-1 bg-[#FF3B5C]/10 hover:bg-[#FF3B5C]/20 text-[#FF3B5C] border border-[#FF3B5C]/30 rounded-lg text-[10px] uppercase font-mono font-bold transition-colors cursor-pointer"
          title={isPaused ? "Resume Summary" : "Listen to Simplified Summary"}
        >
          <Play size={12} className={isPaused ? "" : "ml-0.5"} />
          {isPaused ? "Resume" : "Listen"}
        </button>
      ) : (
        <button
          onClick={handlePause}
          className="flex items-center gap-1.5 px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-theme rounded-lg text-[10px] uppercase font-mono font-bold transition-colors cursor-pointer"
        >
          <Pause size={12} />
          Pause
        </button>
      )}

      {(isPlaying || isPaused) && (
        <button
          onClick={handleStop}
          className="flex items-center gap-1.5 px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 rounded-lg text-[10px] uppercase font-mono font-bold transition-colors cursor-pointer"
        >
          <Square size={10} />
          Stop
        </button>
      )}

      {isPlaying && (
        <div className="flex items-center gap-1 ml-1">
          <span className="w-1 h-2.5 bg-[#FF3B5C] rounded-full animate-pulse"></span>
          <span className="w-1 h-4 bg-[#FF3B5C] rounded-full animate-pulse" style={{ animationDelay: "150ms" }}></span>
          <span className="w-1 h-2 bg-[#FF3B5C] rounded-full animate-pulse" style={{ animationDelay: "300ms" }}></span>
        </div>
      )}
    </div>
  );
}
