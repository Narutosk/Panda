import React, { useState } from 'react';
import {
  BirthdayCakeIllustration,
  FloatingBalloon,
  FloatingButterfly,
  SoftCloud,
  SparkleStar,
} from './DreamyMotifs';

interface HeroSectionProps {
  kicker: string;
  heading: string;
  subtitle: string;
  ctaLabel: string;
  birthdayDate: string;
  onExplore: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  kicker,
  heading,
  subtitle,
  ctaLabel,
  birthdayDate,
  onExplore,
}) => {
  const [candlesLit, setCandlesLit] = useState(true);

  return (
    <section
      id="home"
      className="relative min-h-[92vh] flex items-center pt-24 pb-16 sm:pt-28 sm:pb-20 px-4 sm:px-8 overflow-hidden"
      style={{
        background:
          'linear-gradient(165deg, #FFFBF7 0%, #FBE8EE 48%, #EFE8F7 100%)',
      }}
    >
      {/* Soft clouds */}
      <SoftCloud className="absolute top-16 -left-12 w-64 sm:w-80 opacity-65 animate-cloud-drift" />
      <SoftCloud className="hidden sm:block absolute bottom-12 right-4 w-72 opacity-55 animate-cloud-drift" />

      {/* Floating balloons */}
      <div className="hidden sm:block absolute top-24 left-[6%] animate-float-balloon">
        <FloatingBalloon tone="pink" size={64} />
      </div>
      <div
        className="hidden lg:block absolute top-32 right-[7%] animate-float-balloon"
        style={{ animationDelay: '1.3s' }}
      >
        <FloatingBalloon tone="lavender" size={70} />
      </div>
      <div
        className="hidden md:block absolute bottom-16 left-[12%] animate-float-balloon"
        style={{ animationDelay: '2.1s' }}
      >
        <FloatingBalloon tone="rosegold" size={54} />
      </div>

      {/* Butterflies & twinkling stars */}
      <div className="absolute top-28 right-[16%] animate-butterfly-flight opacity-85">
        <FloatingButterfly color="rose" size={32} />
      </div>
      <div
        className="hidden sm:block absolute bottom-24 right-[22%] animate-butterfly-flight opacity-80"
        style={{ animationDelay: '3s' }}
      >
        <FloatingButterfly color="gold" size={28} />
      </div>
      <SparkleStar className="absolute top-[22%] left-[22%] animate-twinkle" size={14} color="#C88A7E" />
      <SparkleStar className="absolute top-[36%] right-[12%] animate-twinkle" size={18} color="#9E8CC7" />
      <SparkleStar className="absolute bottom-[20%] left-[42%] animate-twinkle" size={13} color="#D29B7B" />

      {/* Content Container */}
      <div className="relative z-10 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Typographic Editorial Focal Point */}
        <div className="lg:col-span-7 text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start gap-2.5 text-xs tracking-[0.18em] uppercase text-[#96524B] font-medium">
            <span>{kicker}</span>
            <span aria-hidden="true">·</span>
            <span>{birthdayDate}</span>
          </div>

          <h1 className="mt-4 font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold text-[#2D2129] leading-[1.08] tracking-tight text-balance">
            {heading}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-[#5C4B56] max-w-xl mx-auto lg:mx-0 leading-relaxed">
            {subtitle}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <button
              type="button"
              onClick={onExplore}
              className="px-7 py-3.5 rounded-full bg-[#B8736A] hover:bg-[#A35E55] active:scale-[0.98] text-[#FFFBF7] text-sm sm:text-base font-medium shadow-[0_12px_30px_rgba(184,115,106,0.28)] transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B8736A]"
            >
              {ctaLabel}
            </button>
          </div>
        </div>

        {/* Right Column: Animated Birthday Cake & Soft Halo */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
          <div className="relative p-6 sm:p-10 rounded-[2rem] bg-[#FFFBF7]/65 backdrop-blur-sm border border-[#EDD8D4] shadow-[0_24px_60px_rgba(140,95,90,0.09)] flex flex-col items-center">
            <div className="absolute -top-4 -right-4 animate-float-slow pointer-events-none">
              <FloatingButterfly color="lavender" size={34} />
            </div>
            <BirthdayCakeIllustration
              candlesLit={candlesLit}
              onToggleCandles={() => setCandlesLit((lit) => !lit)}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
