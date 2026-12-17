import React, { useCallback, useEffect, useRef } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { FloatingButterfly, SparkleStar } from './DreamyMotifs';

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  radius: number;
}

interface FinalSurpriseProps {
  heading: string;
  message: string;
  finalLine: string;
  onReplayOpening: () => void;
}

const FIREWORK_COLORS = [
  '#F2B8C6', // pastel pink
  '#C9B7EA', // lavender
  '#EBC88B', // warm gold
  '#DF9A8E', // rose gold
  '#FFF2DA', // cream starlight
];

export const FinalSurprise: React.FC<FinalSurpriseProps> = ({
  heading,
  message,
  finalLine,
  onReplayOpening,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<FireworkSpark[]>([]);
  const isVisibleRef = useRef(false);

  const spawnFirework = useCallback((cx?: number, cy?: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const x = cx ?? canvas.width * (0.18 + Math.random() * 0.64);
    const y = cy ?? canvas.height * (0.18 + Math.random() * 0.44);
    const color =
      FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    const count = 34;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const speed = 1.4 + Math.random() * 3.4;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.01,
        color,
        radius: 1.5 + Math.random() * 1.8,
      });
    }
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncSize = () => {
      if (!canvas || !section) return;
      canvas.width = section.clientWidth;
      canvas.height = section.clientHeight;
    };
    syncSize();
    window.addEventListener('resize', syncSize);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.25 }
    );
    observer.observe(section);

    const autoTimer = window.setInterval(() => {
      if (isVisibleRef.current) {
        spawnFirework();
      }
    }, 1800);

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const nextSparks: FireworkSpark[] = [];
      for (const s of sparksRef.current) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.035;
        s.vx *= 0.985;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) continue;

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        nextSparks.push(s);
      }

      sparksRef.current = nextSparks;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(autoTimer);
      window.removeEventListener('resize', syncSize);
      observer.disconnect();
    };
  }, [spawnFirework]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    spawnFirework(e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <footer
      ref={sectionRef}
      id="finale"
      onClick={handleCanvasClick}
      className="relative py-28 sm:py-36 px-4 sm:px-8 overflow-hidden text-[#FFFBF7] cursor-pointer"
      style={{
        background:
          'linear-gradient(170deg, #3A2A3B 0%, #4A344D 45%, #2D2129 100%)',
      }}
    >
      {/* Magical Fireworks Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Twinkling stars & floating butterflies */}
      <SparkleStar className="absolute top-16 left-[14%] animate-twinkle" size={14} color="#F2C89B" />
      <SparkleStar className="absolute top-24 right-[16%] animate-twinkle" size={18} color="#E9BFD1" />
      <SparkleStar className="absolute bottom-24 left-[20%] animate-twinkle" size={13} color="#C9B7EA" />
      <SparkleStar className="absolute bottom-20 right-[18%] animate-twinkle" size={16} color="#F2C89B" />

      <div className="absolute top-20 left-[9%] animate-butterfly-flight opacity-85">
        <FloatingButterfly color="gold" size={34} />
      </div>
      <div
        className="absolute bottom-20 right-[10%] animate-butterfly-flight opacity-85"
        style={{ animationDelay: '2.2s' }}
      >
        <FloatingButterfly color="rose" size={32} />
      </div>

      {/* Finale Copy */}
      <div className="relative z-10 max-w-2xl mx-auto text-center">
        <h2 className="font-display text-4xl sm:text-6xl font-semibold text-[#FFFBF7] leading-tight text-balance">
          {heading}
        </h2>

        <p className="mt-6 text-base sm:text-lg text-[#EFE2E8] leading-relaxed">
          {message}
        </p>

        <p className="mt-7 font-display italic text-2xl sm:text-4xl text-[#F5CED8]">
          {finalLine}
        </p>

        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => {
              spawnFirework();
              window.setTimeout(() => spawnFirework(), 180);
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C9857C] hover:bg-[#B8736A] text-[#FFFBF7] text-sm font-medium shadow-[0_10px_28px_rgba(0,0,0,0.22)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            Launch Fireworks
          </button>

          <button
            type="button"
            onClick={onReplayOpening}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/18 text-[#FFFBF7] border border-white/20 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Replay Surprise
          </button>
        </div>

        <p className="mt-12 text-xs tracking-wide text-[#C9B7C2]">
          Tap anywhere on the night sky for extra fireworks
        </p>
      </div>
    </footer>
  );
};
