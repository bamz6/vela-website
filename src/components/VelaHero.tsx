import React from 'react';
import { ChevronRight } from 'lucide-react';
import { VelaBackground3D } from './VelaBackground3D';

interface VelaHeroProps {
  onOpenDownload: () => void;
}

export const VelaHero: React.FC<VelaHeroProps> = ({ onOpenDownload }) => {
  return (
    <section
      id="overview"
      aria-labelledby="hero-heading"
      className="relative min-h-[72vh] sm:min-h-[82vh] flex items-center overflow-x-clip bg-[#050505]"
    >
      {/* Animated futuristic 3D book framed on the right half of the hero */}
      <VelaBackground3D />

      {/* Soft left-side & bottom edge fade so hero copy stays effortlessly readable */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#050505]/92 via-[#050505]/45 to-transparent lg:from-[#050505]/70 lg:via-[#050505]/20 lg:to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-[1] bg-gradient-to-t from-[#050505] to-transparent"
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-16 sm:pb-24">
        <div className="text-center lg:text-left max-w-xl mx-auto lg:mx-0 space-y-6">
          <h1
            id="hero-heading"
            className="text-5xl sm:text-7xl font-bold tracking-tight text-vela-text leading-[1.05]"
          >
            vela
          </h1>

          <p className="text-base text-vela-text-secondary leading-relaxed max-w-lg mx-auto lg:mx-0 text-balance">
            VELA keeps the interface quiet so documents stay front and center—designed for calm,
            comfortable PDF reading without visual clutter or distractions.
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenDownload}
              className="min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-vela-accent hover:bg-vela-accent-hover active:bg-vela-accent-active rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Download VELA
            </button>

            <a
              href="#features"
              className="min-h-[44px] px-5 py-2.5 text-sm font-medium text-vela-text-secondary hover:text-vela-text bg-vela-surface/90 hover:bg-vela-surface-elevated border border-vela-border hover:border-vela-border-active rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Explore Features</span>
              <ChevronRight size={15} className="text-vela-accent-text" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
