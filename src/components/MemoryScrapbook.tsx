import React, { useEffect, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MemoryItem } from '../config/birthdayConfig';

interface MemoryScrapbookProps {
  kicker: string;
  heading: string;
  subheading: string;
  memories: MemoryItem[];
}

const TONE_BACKGROUNDS: Record<MemoryItem['placeholderTone'], string> = {
  blush: 'linear-gradient(135deg, #FBE8EE 0%, #F4CFD9 100%)',
  lavender: 'linear-gradient(135deg, #EFE8F7 0%, #DCD0EE 100%)',
  champagne: 'linear-gradient(135deg, #FAF0E6 0%, #EDD7C8 100%)',
  peach: 'linear-gradient(135deg, #FBECE6 0%, #F2D2C7 100%)',
  twilight: 'linear-gradient(135deg, #EBEAF6 0%, #D9D5EC 100%)',
  sage: 'linear-gradient(135deg, #EEF3EE 0%, #D7E2D8 100%)',
};

export const MemoryScrapbook: React.FC<MemoryScrapbookProps> = ({
  kicker,
  heading,
  subheading,
  memories,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % memories.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + memories.length) % memories.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, memories.length]);

  const activeLightboxItem =
    selectedIndex !== null ? memories[selectedIndex] : null;

  return (
    <section
      id="memories"
      className="relative py-20 sm:py-28 px-4 sm:px-8 bg-[#FFFBF7]"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header (Strictly Read-Only) */}
        <div className="max-w-2xl mb-14">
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

        {/* Polaroid Scrapbook Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
          {memories.map((item, idx) => (
            <article
              key={item.id}
              style={{ transform: `rotate(${item.tiltDeg}deg)` }}
              className="group relative bg-[#FFFDFB] p-3.5 pb-6 rounded-2xl border border-[#EDE0DC] shadow-[0_14px_34px_rgba(45,33,41,0.07)] hover:shadow-[0_22px_45px_rgba(150,82,75,0.13)] hover:rotate-0 hover:-translate-y-1.5 transition-all duration-300"
            >
              {/* Delicate washi-tape accent at top */}
              <div
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 rounded-sm bg-[#EAD2DC]/75 border border-[#DFC2CD]/60 rotate-[-2deg]"
              />

              {/* Photo Frame */}
              <div className="relative aspect-[4/4.2] w-full rounded-xl overflow-hidden bg-[#F9F2F4]">
                {item.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className="w-full h-full block cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8736A]"
                    aria-label={`Enlarge photograph: ${item.caption}`}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    style={{ background: TONE_BACKGROUNDS[item.placeholderTone] }}
                    className="w-full h-full flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B8736A]"
                    aria-label={`View ${item.dateLabel}`}
                  >
                    <div className="w-12 h-12 rounded-full bg-[#FFFBF7]/75 border border-[#E5CED5] flex items-center justify-center text-[#96524B] mb-3">
                      <Camera className="w-5 h-5" />
                    </div>
                    <p className="font-display italic text-xl text-[#4A3843]">
                      {item.dateLabel}
                    </p>
                    <p className="mt-1 text-xs text-[#6E5B66]">
                      A cherished chapter
                    </p>
                  </button>
                )}
              </div>

              {/* Read-Only Polaroid Caption & Date */}
              <div className="mt-4 px-1">
                <p className="text-[11px] tracking-wider uppercase text-[#867480] mb-1">
                  {item.dateLabel}
                </p>
                <p className="font-display italic text-xl text-[#2D2129] leading-snug">
                  {item.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Fullscreen Polaroid Lightbox */}
      {activeLightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-[#2D2129]/82 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged photograph viewer"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-[#FFFDFB] p-4 sm:p-6 rounded-2xl shadow-2xl animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-[#FFFBF7] text-[#2D2129] border border-[#E5D2CD] shadow-md flex items-center justify-center hover:bg-[#FBE8EE] transition-colors cursor-pointer"
              aria-label="Close enlarged photo"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative rounded-xl overflow-hidden bg-[#F9F2F4] max-h-[68vh] flex items-center justify-center">
              {activeLightboxItem.imageUrl ? (
                <img
                  src={activeLightboxItem.imageUrl}
                  alt={activeLightboxItem.caption}
                  referrerPolicy="no-referrer"
                  className="max-h-[68vh] w-auto object-contain"
                />
              ) : (
                <div
                  style={{
                    background:
                      TONE_BACKGROUNDS[activeLightboxItem.placeholderTone],
                  }}
                  className="w-full h-72 flex flex-col items-center justify-center p-6 text-center"
                >
                  <p className="font-display italic text-2xl text-[#4A3843]">
                    {activeLightboxItem.dateLabel}
                  </p>
                  <p className="text-sm text-[#6E5B66] mt-1">
                    {activeLightboxItem.caption}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#867480]">
                  {activeLightboxItem.dateLabel}
                </p>
                <p className="font-display italic text-2xl text-[#2D2129] mt-0.5">
                  {activeLightboxItem.caption}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex((prev) =>
                      prev === null
                        ? null
                        : (prev - 1 + memories.length) % memories.length
                    )
                  }
                  className="w-10 h-10 rounded-full bg-[#FBE8EE] hover:bg-[#F2D5DF] text-[#2D2129] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Previous memory"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex((prev) =>
                      prev === null ? null : (prev + 1) % memories.length
                    )
                  }
                  className="w-10 h-10 rounded-full bg-[#FBE8EE] hover:bg-[#F2D5DF] text-[#2D2129] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Next memory"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
