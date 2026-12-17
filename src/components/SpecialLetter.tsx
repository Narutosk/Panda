import React, { useState } from 'react';
import { MailOpen, RotateCcw } from 'lucide-react';
import { FloatingButterfly } from './DreamyMotifs';

interface SpecialLetterProps {
  kicker: string;
  heading: string;
  salutation: string;
  message: string;
  signOff: string;
}

export const SpecialLetter: React.FC<SpecialLetterProps> = ({
  kicker,
  heading,
  salutation,
  message,
  signOff,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      id="letter"
      className="relative py-20 sm:py-28 px-4 sm:px-8 overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #FBE8EE 0%, #FFFBF7 55%, #FDF6EE 100%)',
      }}
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12 sm:mb-14">
          <p className="text-xs tracking-[0.2em] uppercase text-[#96524B] font-medium">
            {kicker}
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#2D2129] leading-tight text-balance">
            {heading}
          </h2>
        </div>

        {/* Closed Envelope View */}
        {!isOpen && (
          <div className="flex flex-col items-center justify-center py-6 animate-fade-in-up">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="group relative w-[290px] sm:w-[370px] h-[196px] sm:h-[238px] cursor-pointer perspective-1000 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8736A] rounded-2xl transition-transform duration-300 hover:-translate-y-1.5"
              aria-label="Open birthday letter envelope"
            >
              <div className="absolute -inset-5 rounded-3xl bg-[#E9BECA]/30 blur-2xl group-hover:bg-[#E2AFC0]/45 transition-colors" />

              <div className="relative w-full h-full rounded-2xl bg-[#F9E7EC] border border-[#E6C6CF] shadow-[0_22px_50px_rgba(140,86,96,0.16)] overflow-hidden">
                {/* Inner folded paper hint */}
                <div className="absolute inset-x-6 top-4 bottom-4 rounded-xl bg-[#FFFBF7] border border-[#EED9D3]" />

                {/* Side and bottom envelope geometry */}
                <svg
                  viewBox="0 0 370 238"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <path d="M0 0L185 130L0 238Z" fill="#FCEEF2" stroke="#E7C9D2" strokeWidth="1" />
                  <path d="M370 0L185 130L370 238Z" fill="#FAE7ED" stroke="#E7C9D2" strokeWidth="1" />
                  <path d="M0 238L185 116L370 238Z" fill="#FFF8F9" stroke="#E7C9D2" strokeWidth="1" />
                </svg>

                {/* Top triangular flap */}
                <div className="absolute inset-x-0 top-0 h-[55%]">
                  <svg
                    viewBox="0 0 370 132"
                    className="w-full h-full drop-shadow-sm"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0 0H370L185 128L0 0Z"
                      fill="#F5DDE4"
                      stroke="#E1BDC8"
                      strokeWidth="1.2"
                    />
                  </svg>
                  {/* Wax Seal */}
                  <div className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-br from-[#D8998F] to-[#B46E65] border border-[#ECC3BC] shadow-md flex items-center justify-center group-hover:scale-105 transition-transform">
                    <MailOpen className="w-5 h-5 text-[#FFFBF7]" />
                  </div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="mt-8 px-6 py-3 rounded-full bg-[#B8736A] hover:bg-[#A35E55] text-[#FFFBF7] text-sm font-medium shadow-[0_10px_24px_rgba(184,115,106,0.28)] transition-all cursor-pointer whitespace-nowrap"
            >
              Tap to Open Letter
            </button>
          </div>
        )}

        {/* Unfolded Letter Paper View (Read-Only) */}
        {isOpen && (
          <div className="relative animate-fade-in-up">
            <div
              aria-hidden="true"
              className="mx-auto w-[92%] h-5 rounded-t-2xl bg-[#F5DDE4] border-x border-t border-[#E3C1CB]"
            />

            <div className="relative rounded-2xl bg-[#FFFDF9] border border-[#EAD8D2] shadow-[0_24px_60px_rgba(45,33,41,0.1)] p-7 sm:p-12 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-[#E9D7D1]/70 to-transparent"
              />

              {/* Top Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#F1E4DF]">
                <span className="font-display italic text-2xl sm:text-3xl text-[#96524B]">
                  {salutation}
                </span>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#F7F1EE] hover:bg-[#EDE2DD] text-[#5C4B56] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Close
                </button>
              </div>

              {/* Letter Body */}
              <div className="mt-6 space-y-4 font-display text-[1.35rem] sm:text-[1.55rem] leading-[1.68] text-[#2D2129] whitespace-pre-line">
                {message}
              </div>

              {/* Letter Sign-off */}
              <div className="mt-10 pt-6 border-t border-[#F1E4DF] flex items-center justify-between gap-4">
                <p className="font-display italic text-xl text-[#96524B]">
                  {signOff}
                </p>
                <FloatingButterfly color="gold" size={30} />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
