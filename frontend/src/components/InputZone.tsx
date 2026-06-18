import React, { useState, useEffect, useRef } from "react";
import { X, UploadCloud, Camera, Zap } from "lucide-react";
import { detectPlatform } from "../utils/detectPlatform";
import { compressImage } from "../utils/compressImage";
import { motion, AnimatePresence } from "motion/react";


interface InputZoneProps {
  onAnalyze: (input: { text?: string; file?: File; language?: string }) => Promise<any>;
  isLoading: boolean;
}

const STATIC_PLACEHOLDER = "Paste a tweet, Reddit thread, Discord message, or any social media content...";

const LANGUAGES = [
  { id: "English", label: "English", local: "English" },
  { id: "Hindi", label: "Hindi", local: "हिंदी" },
  { id: "Telugu", label: "Telugu", local: "తెలుగు" },
  { id: "Tamil", label: "Tamil", local: "தமிழ்" },
  { id: "Malayalam", label: "Malayalam", local: "മലയാളം" },
  { id: "Kannada", label: "Kannada", local: "ಕನ್ನಡ" },
  { id: "Bengali", label: "Bengali", local: "বাংলা" },
  { id: "Marathi", label: "Marathi", local: "मराठी" },
];

export function InputZone({ onAnalyze, isLoading }: InputZoneProps) {
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [compressedFile, setCompressedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [mode, setMode] = useState<"text" | "image">("text");
  const [compressionDetails, setCompressionDetails] = useState<{
    before: string;
    after: string;
  } | null>(null);
  const [pulseShake, setPulseShake] = useState(false);
  const [language, setLanguage] = useState("English");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Set mode cleanly on changes
  useEffect(() => {
    if (imageFile) {
      setMode("image");
    } else if (text.trim().length > 0) {
      setMode("text");
    } else {
      setMode("text");
    }
  }, [text, imageFile]);



  // Drag over handler
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  // Image upload handling and client-side compression
  const processAndSetImage = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      console.error("File exceeds 5MB limit.");
      return;
    }

    setImageFile(file);
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);

    // Compress client side silently
    try {
      const { compressedFile: comp, beforeSizeStr, afterSizeStr } = await compressImage(file);
      setCompressedFile(comp);
      setCompressionDetails({ before: beforeSizeStr, after: afterSizeStr });
    } catch (err) {
      setCompressedFile(file);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropFile = e.dataTransfer.files[0];
      if (dropFile.type.startsWith("image/")) {
        await processAndSetImage(dropFile);
      } else {
        console.error("Only JPG, PNG, GIF, or WEBP please.");
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processAndSetImage(e.target.files[0]);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setCompressedFile(null);
    setImagePreview(null);
    setCompressionDetails(null);
  };

  const handleSubmit = async () => {
    if (!text.trim() && !compressedFile) {
      setPulseShake(true);
      setTimeout(() => setPulseShake(false), 500);
      console.error("Please enter some content first.");
      return;
    }

    if (text.length > 5000) {
      console.error("Input exceeds 5000 characters.");
      return;
    }

    try {
      await onAnalyze({
        text: text.trim().length > 0 ? text : undefined,
        file: compressedFile || undefined,
        language: language !== "English" ? language : undefined,
      });
    } catch (err) {
      // Handled in parent
    }
  };



  const detected = detectPlatform(text);

  return (
    <motion.div
      animate={{ x: pulseShake ? [-8, 8, -8, 8, 0] : 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-5xl mx-auto px-4 md:px-0 mt-2"
    >
      <div 
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`w-full bg-secondary-theme border rounded-2xl theme-transition overflow-hidden hover:shadow-xl hover:shadow-[#FF3B5C]/5 transition-all duration-300 ${
          isDragActive 
            ? "border-[#FF3B5C] scale-[1.02] bg-[#FF3B5C]/5" 
            : "border-theme"
        }`}
      >
        {/* Top bar with auto-detect modes and platforms */}
        <div className="flex items-center justify-between border-b border-theme/60 bg-elevated-theme/40 px-5 py-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono text-secondary-theme uppercase tracking-wider block mt-0.5">Mode:</span>
            <div className="bg-primary-theme self-center px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold text-[#FF3B5C] border border-[#FF3B5C]/20 flex items-center gap-1.5 capitalize">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B5C] animate-pulse" />
              {mode === "image" ? "Image" : "Text"}
            </div>
          </div>

          {/* Autodetect Platform label */}
          {text.trim().length > 0 && (
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-semibold transition-all duration-200 uppercase tracking-wider font-mono ${detected.color}`}>
              {/* Emojis removed from platform detect if any */}
              <span>{detected.name}</span>
            </div>
          )}
        </div>

        {/* Workspace body */}
        <div className="p-5 relative md:p-6">
          <div className="flex flex-col gap-4">
            {/* Input TextBox */}
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={STATIC_PLACEHOLDER}
              className="w-full min-h-[160px] max-h-[400px] bg-transparent outline-none border-none text-primary-theme placeholder-zinc-500 font-sans text-sm md:text-base leading-relaxed"
              maxLength={5000}
              disabled={isLoading}
            />

            {/* Compressed Thumbnail View */}
            <AnimatePresence>
              {imagePreview && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 10 }}
                  className="relative p-2 bg-elevated-theme rounded-xl border border-theme flex flex-col md:flex-row gap-4 items-center justify-between mt-2"
                >
                  <div className="flex items-center gap-3 w-full">
                    <img 
                      src={imagePreview} 
                      alt="Compressed preview" 
                      className="w-20 h-20 rounded-lg object-cover border border-theme/60 bg-black/40"
                    />
                    <div className="flex-1 text-left">
                      <p className="text-xs font-semibold text-primary-theme truncate">
                        {imageFile?.name || "Uploaded Screenshot"}
                      </p>
                      {!compressionDetails && (
                        <span className="text-[10px] text-zinc-500 font-mono mt-0.5 block">
                          Processing image...
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 md:relative md:top-auto md:right-auto p-1.5 bg-[#FF3B5C] rounded-full text-white hover:bg-red-600 transition-colors pointer shadow-lg cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Desktop Drag and Drop CTA & Mobile Quick buttons */}
            {!imagePreview && (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group border border-dashed border-theme hover:border-[#FF3B5C]/50 rounded-xl p-4 flex flex-col items-center justify-center gap-2 bg-elevated-theme/30 hover:bg-hover-theme/30 cursor-pointer transition-all mt-1"
              >
                <div className="w-10 h-10 rounded-full bg-[#FF3B5C]/10 flex items-center justify-center text-[#FF3B5C] group-hover:scale-110 transition-transform duration-200">
                  <UploadCloud size={20} />
                </div>
                <div className="text-center">
                  <span className="font-sans text-xs text-secondary-theme font-semibold">
                    Drop your screenshot here
                  </span>
                  <span className="block text-xs font-sans text-zinc-500 mt-1">
                    or click to browse — JPG, PNG up to 5MB
                  </span>
                </div>
              </div>
            )}

            {/* Hidden Input Selectors */}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />

            <input 
              type="file" 
              ref={cameraInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              capture="environment" 
              className="hidden" 
            />

            {/* Mobile-only Direct Camera button */}
            {!imagePreview && (
              <button 
                onClick={() => cameraInputRef.current?.click()}
                className="md:hidden py-3 px-4 border border-theme rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-primary-theme bg-elevated-theme hover:bg-hover-theme cursor-pointer active:scale-95 transition-all"
              >
                <Camera size={16} />
                <span>Take Photo</span>
              </button>
            )}

            {/* Premium Language Selector Row */}
            <div className="flex flex-col gap-2 mt-2 pt-5 border-t border-theme/30">
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => setLanguage(lang.id)}
                    type="button"
                    className={`flex-shrink-0 px-4 py-2.5 rounded-xl border transition-all cursor-pointer snap-start flex flex-col items-center justify-center gap-0.5 ${
                      language === lang.id
                        ? "bg-[#FF3B5C]/10 border-[#FF3B5C] text-[#FF3B5C] shadow-sm shadow-[#FF3B5C]/10"
                        : "bg-elevated-theme/20 border-theme text-zinc-400 hover:border-[#FF3B5C]/40 hover:bg-elevated-theme/50"
                    }`}
                  >
                    <span className="font-sans font-bold text-sm">{lang.local}</span>
                    {lang.id !== "English" && (
                      <span className={`font-mono text-[9px] ${language === lang.id ? "text-[#FF3B5C]/80" : "text-zinc-600"}`}>
                        {lang.id}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions and submit */}
        <div className="flex items-center justify-between border-t border-theme/60 bg-elevated-theme/20 px-5 py-4">
          {/* Character countdown indicator */}
          <span className={`font-mono text-xs ${text.length > 4500 ? "text-red-500 font-bold" : "text-zinc-500"}`}>
            {text.length} / 5000
          </span>

          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className={`px-6 py-3 rounded-xl font-medium text-sm text-white flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95 relative ${
              isLoading 
                ? "bg-zinc-800 border border-zinc-700 text-zinc-500 w-full md:w-auto font-sans" 
                : "bg-gradient-to-r from-red-500 via-[#FF3B5C] to-purple-600 hover:opacity-90 shimmer-sweep text-white w-full md:w-auto font-sans hover:scale-[1.02]"
            }`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Analyzing content...</span>
              </>
            ) : (
              <>
                <Zap size={16} />
                <span>Analyze</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
