import React from 'react';
import { LotusAndFeatherMotif, SparkleStar } from './DreamyMotifs';

interface KrishnaBlessingsProps {
  kicker: string;
  heading: string;
  message: string;
  closingNote: string;
}

export const KrishnaBlessings: React.FC<KrishnaBlessingsProps> = ({
  kicker,
  heading,
  message,
  closingNote,
}) => {
  return (
    <section
      id="blessings"
      className="relative py-24 sm:py-32 px-4 sm:px-8 overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 30%, #FFF6DF 0%, #FDF4EA 42%, #F3ECF8 100%)',
      }}
    >
      {/* Gentle ambient golden stars */}
      <SparkleStar className="absolute top-16 left-[15%] animate-twinkle" size={14} color="#C9A25B" />
      <SparkleStar className="absolute top-24 right-[18%] animate-twinkle" size={16} color="#C9A25B" />
      <SparkleStar className="absolute bottom-20 left-[22%] animate-twinkle" size={12} color="#9E8CC7" />
      <SparkleStar className="absolute bottom-24 right-[20%] animate-twinkle" size={14} color="#C9A25B" />

      <div className="relative z-10 max-w-3xl mx-auto text-center">
        <div className="rounded-[2rem] bg-[#FFFDF9]/82 backdrop-blur-sm border border-[#EADBC8] shadow-[0_24px_64px_rgba(182,145,86,0.1)] px-7 py-12 sm:px-14 sm:py-16">
          {/* Lotus & Peacock Feather Motif */}
          <div className="mx-auto w-56 sm:w-64 mb-4">
            <LotusAndFeatherMotif className="w-full h-auto" />
          </div>

          <p className="text-xs tracking-[0.22em] uppercase text-[#9A7440] font-medium">
            {kicker}
          </p>

          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold text-[#2D2129] leading-tight text-balance">
            {heading}
          </h2>

          <div
            aria-hidden="true"
            className="mx-auto my-6 w-16 h-px bg-gradient-to-r from-transparent via-[#C9A25B] to-transparent"
          />

          <p className="font-display italic text-2xl sm:text-[1.75rem] text-[#4B3A3F] leading-relaxed max-w-2xl mx-auto">
            {message}
          </p>

          <p className="mt-8 text-xs tracking-[0.2em] uppercase text-[#8A7568]">
            {closingNote}
          </p>
        </div>
      </div>
    </section>
  );
};
