import React from "react";

export function DramaCardSkeleton() {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-0 mt-8 animate-pulse text-left">
      <div className="bg-secondary-theme border border-theme rounded-2xl p-6 md:p-8 flex flex-col gap-6">
        
        {/* Header Skeletons */}
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <div className="w-20 h-5 bg-elevated-theme rounded-full" />
            <div className="w-20 h-5 bg-elevated-theme rounded-full" />
          </div>
          <div className="w-3/4 h-8 bg-elevated-theme rounded-lg" />
          <div className="w-1/2 h-4 bg-elevated-theme rounded" />
        </div>

        {/* 2 Grid split layout mirroring desktop view */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mt-4">
          <div className="md:col-span-8 flex flex-col gap-6">
            
            {/* Origin segment skeleton */}
            <div className="p-4 bg-elevated-theme/30 border border-theme/40 rounded-xl flex flex-col gap-2.5">
              <div className="w-24 h-4 bg-elevated-theme rounded" />
              <div className="w-full h-12 bg-elevated-theme rounded" />
            </div>

            {/* Timeline segment skeleton */}
            <div className="p-4 bg-elevated-theme/30 border border-theme/40 rounded-xl flex flex-col gap-4">
              <div className="w-32 h-4 bg-elevated-theme rounded" />
              <div className="space-y-2">
                <div className="w-full h-4 bg-elevated-theme rounded text-xs" />
                <div className="w-full h-4 bg-elevated-theme rounded text-xs" />
                <div className="w-11/12 h-4 bg-elevated-theme rounded text-xs" />
              </div>
            </div>

            {/* Verdict segment skeleton */}
            <div className="p-4 bg-elevated-theme/30 border border-theme/40 rounded-xl flex flex-col gap-3">
              <div className="w-28 h-4 bg-elevated-theme rounded" />
              <div className="w-full h-16 bg-elevated-theme rounded" />
            </div>

          </div>

          <div className="md:col-span-4 flex flex-col gap-6">
            
            {/* Score circle placeholder */}
            <div className="w-full h-[180px] bg-elevated-theme/30 border border-theme/40 rounded-2xl flex flex-col items-center justify-center gap-2">
              <div className="w-24 h-24 rounded-full bg-elevated-theme" />
              <div className="w-16 h-3 bg-elevated-theme rounded" />
            </div>

            {/* Players placeholder */}
            <div className="p-4 bg-elevated-theme/30 border border-theme/40 rounded-xl flex flex-col gap-3">
              <div className="w-24 h-4 bg-elevated-theme rounded" />
              <div className="flex gap-2">
                <div className="w-8 h-8 rounded-full bg-elevated-theme" />
                <div className="w-1/2 h-6 bg-elevated-theme rounded my-auto" />
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
