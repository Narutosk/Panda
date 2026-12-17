import React from 'react';
import { WishItem } from '../config/birthdayConfig';
import { FloatingButterfly, SparkleStar } from './DreamyMotifs';

interface WishesSectionProps {
  kicker: string;
  heading: string;
  subheading: string;
  wishes: WishItem[];
}

export const WishesSection: React.FC<WishesSectionProps> = ({
  kicker,
  heading,
  subheading,
  wishes,
}) => {
  return (
    <section
      id="wishes"
      className="relative py-20 sm:py-28 px-4 sm:px-8 overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #FFFBF7 0%, #F4EDF9 50%, #FBE8EE 100%)',
      }}
    >
      {/* Floating butterflies & twinkling stars */}
      <div className="absolute top-14 left-[8%] animate-butterfly-flight opacity-80">
        <FloatingButterfly color="lavender" size={34} />
      </div>
      <div
        className="hidden sm:block absolute bottom-16 right-[8%] animate-butterfly-flight opacity-80"
        style={{ animationDelay: '2.6s' }}
      >
        <FloatingButterfly color="rose" size={32} />
      </div>
      <SparkleStar className="absolute top-28 right-[18%] animate-twinkle" size={14} color="#9E8CC7" />
      <SparkleStar className="absolute bottom-24 left-[18%] animate-twinkle" size={16} color="#C88A7E" />

      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs tracking-[0.2em] uppercase text-[#96524B] font-medium">
            {kicker}
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#2D2129] leading-tight text-balance">
            {heading}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#5C4B56] leading-relaxed">
            {subheading}
          </p>
        </div>

        {/* Animated Wish Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
          {wishes.map((wish, idx) => {
            // Make top 3 span 2 columns each (3 cards row), bottom 2 span 3 columns each (2 balanced cards row)
            const spanClass =
              idx < 3 ? 'md:col-span-2' : 'md:col-span-3';
            return (
              <div
                key={wish.id}
                className={`${spanClass} group relative rounded-2xl bg-[#FFFBF7]/88 backdrop-blur-sm border border-[#E9D8E0] p-7 sm:p-8 shadow-[0_12px_32px_rgba(45,33,41,0.04)] hover:shadow-[0_20px_44px_rgba(140,118,179,0.14)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#867480] mb-5">
                  <span className="font-mono tabular-nums tracking-wider text-[#96524B]">
                    {wish.number}
                  </span>
                  <span aria-hidden="true" className="text-[#CBB8D8]">
                    ·
                  </span>
                  <span className="tracking-wide">{wish.accentNote}</span>
                </div>

                <p className="font-display text-2xl sm:text-[1.65rem] font-medium text-[#2D2129] leading-snug">
                  {wish.text}
                </p>

                <div className="mt-6 flex justify-end opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-300">
                  <FloatingButterfly
                    color={idx % 2 === 0 ? 'rose' : 'lavender'}
                    size={24}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
