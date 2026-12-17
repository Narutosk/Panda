import React, { useState } from 'react';
import { FloatingButterfly, SoftCloud, SparkleStar } from './DreamyMotifs';

interface OpeningSurpriseProps {
  title: string;
  subtitle: string;
  buttonLabel: string;
  envelopeHint: string;
  nickname: string;
  onOpenComplete: () => void;
  onStartMusic: () => void;
}

export const OpeningSurprise: React.FC<OpeningSurpriseProps> = ({
  title,
  subtitle,
  buttonLabel,
  envelopeHint,
  nickname,
  onOpenComplete,
  onStartMusic,
}) => {
  const [stage, setStage] = useState<'idle' | 'opening' | 'fading'>('idle');

  const handleTriggerOpen = () => {
    if (stage !== 'idle') return;
    onStartMusic();
    setStage('opening');

    window.setTimeout(() => {
      setStage('fading');
    }, 1050);

    window.setTimeout(() => {
      onOpenComplete();
    }, 1550);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 py-10 overflow-hidden transition-opacity duration-500 ${
        stage === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 20% 20%, #FBE8EE 0%, #FFFBF7 45%, #EFE8F7 100%)',
      }}
    >
      {/* Soft drifting clouds */}
      <SoftCloud className="absolute top-8 -left-10 w-52 sm:w-72 opacity-65 animate-cloud-drift" />
      <SoftCloud
        className="absolute bottom-10 -right-12 w-56 sm:w-80 opacity-60 animate-cloud-drift"
      />

      {/* Ambient twinkling stars */}
      <SparkleStar className="absolute top-[16%] left-[18%] animate-twinkle" size={14} color="#C88A7E" />
      <SparkleStar className="absolute top-[24%] right-[20%] animate-twinkle" size={18} color="#9E8CC7" />
      <SparkleStar className="absolute bottom-[22%] left-[24%] animate-twinkle" size={12} color="#D29B7B" />
      <SparkleStar className="absolute bottom-[18%] right-[16%] animate-twinkle" size={16} color="#C88A7E" />

      {/* Butterflies that flutter gently, and soar on open */}
      <div
        className={`absolute top-[20%] left-[12%] sm:left-[24%] transition-all duration-1000 ${
          stage !== 'idle'
            ? '-translate-y-16 translate-x-10 scale-110 opacity-100'
            : 'animate-butterfly-flight opacity-85'
        }`}
      >
        <FloatingButterfly color="rose" size={38} />
      </div>
      <div
        className={`absolute bottom-[24%] right-[10%] sm:right-[23%] transition-all duration-1000 ${
          stage !== 'idle'
            ? '-translate-y-20 -translate-x-8 scale-110 opacity-100'
            : 'animate-butterfly-flight opacity-85'
        }`}
      >
        <FloatingButterfly color="lavender" size={34} />
      </div>

      {/* Main Centered Invitation */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-xl mx-auto">
        <p className="text-xs sm:text-sm tracking-[0.22em] uppercase text-[#96524B] font-medium mb-3">
          For {nickname}
        </p>

        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#2D2129] leading-[1.15] tracking-tight text-balance">
          {title}
        </h1>

        <p className="mt-4 text-sm sm:text-base text-[#5C4B56] max-w-md leading-relaxed">
          {subtitle}
        </p>

        {/* Animated Interactive Envelope */}
        <div className="mt-10 mb-8 relative perspective-1000">
          <button
            type="button"
            onClick={handleTriggerOpen}
            aria-label={buttonLabel}
            className="group relative w-[250px] sm:w-[290px] h-[168px] sm:h-[190px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8736A] rounded-2xl transition-transform duration-300 hover:-translate-y-1.5"
          >
            {/* Soft aura underneath */}
            <div className="absolute -inset-4 rounded-3xl bg-[#F2C6D4]/30 blur-2xl group-hover:bg-[#E7B5C6]/45 transition-colors duration-300" />

            {/* Envelope Back */}
            <div className="relative w-full h-full rounded-2xl bg-[#F7E3E8] border border-[#E6C5CE] shadow-[0_20px_45px_rgba(140,86,96,0.16)] overflow-visible">
              {/* Rising inner invitation card */}
              <div
                className={`absolute left-4 right-4 top-3 bottom-3 rounded-xl bg-[#FFFBF7] border border-[#EAD4CE] shadow-sm flex flex-col items-center justify-center px-4 transition-all duration-700 ease-out ${
                  stage !== 'idle'
                    ? '-translate-y-20 sm:-translate-y-24 opacity-100 scale-100'
                    : 'translate-y-0 opacity-90 scale-[0.97]'
                }`}
              >
                <span className="font-display italic text-xl sm:text-2xl text-[#96524B]">
                  Happy Birthday, {nickname}
                </span>
                <span className="mt-1 text-[11px] tracking-widest uppercase text-[#867480]">
                  A little world awaits
                </span>
              </div>

              {/* Envelope Side & Bottom Pocket Flaps */}
              <svg
                viewBox="0 0 290 190"
                className="absolute inset-0 w-full h-full pointer-events-none rounded-2xl overflow-hidden"
                preserveAspectRatio="none"
              >
                <path d="M0 0L145 108L0 190Z" fill="#FBECEF" stroke="#E7C8D1" strokeWidth="1" />
                <path d="M290 0L145 108L290 190Z" fill="#F9E7EC" stroke="#E7C8D1" strokeWidth="1" />
                <path d="M0 190L145 96L290 190Z" fill="#FFF7F8" stroke="#E7C8D1" strokeWidth="1" />
              </svg>

              {/* Top Flap (animates open) */}
              <div
                className={`absolute inset-x-0 top-0 h-[56%] origin-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] preserve-3d ${
                  stage !== 'idle' ? '[transform:rotateX(175deg)] z-0' : 'z-20'
                }`}
              >
                <svg
                  viewBox="0 0 290 108"
                  className="w-full h-full drop-shadow-sm"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 2C2 0.8 3.2 0 4.5 0H285.5C286.8 0 288 0.8 288 2L145 106L2 2Z"
                    fill="#F4DCE3"
                    stroke="#E1BCC7"
                    strokeWidth="1.2"
                  />
                </svg>

                {/* Wax Seal */}
                <div
                  className={`absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-11 h-11 rounded-full bg-gradient-to-br from-[#D8998F] to-[#B46E65] border border-[#ECC3BC] shadow-md flex items-center justify-center transition-opacity duration-300 ${
                    stage !== 'idle' ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <span className="font-display italic text-lg text-[#FFFBF7] font-semibold">
                    P
                  </span>
                </div>
              </div>
            </div>
          </button>

          {/* Burst butterflies on open */}
          {stage !== 'idle' && (
            <>
              <div className="absolute -top-8 left-6 animate-fade-in-up pointer-events-none">
                <FloatingButterfly color="gold" size={30} />
              </div>
              <div className="absolute -top-12 right-6 animate-fade-in-up pointer-events-none">
                <FloatingButterfly color="rose" size={28} />
              </div>
            </>
          )}
        </div>

        <p className="text-xs text-[#867480] mb-5">{envelopeHint}</p>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={handleTriggerOpen}
          disabled={stage !== 'idle'}
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#B8736A] hover:bg-[#A35E55] active:scale-[0.98] text-[#FFFBF7] font-medium text-sm sm:text-base shadow-[0_10px_28px_rgba(184,115,106,0.32)] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B8736A] whitespace-nowrap disabled:opacity-75"
        >
          {stage === 'idle' ? buttonLabel : 'Opening Your Surprise...'}
        </button>
      </div>
    </div>
  );
};
