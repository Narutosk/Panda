import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  color: string;
  twinklePhase: number;
  isBurst: boolean;
}

interface SparkleCanvasProps {
  burstTrigger?: number;
  className?: string;
}

const PASTEL_PALETTE = [
  '#D9948B', // rose gold
  '#E8B4C4', // pastel pink
  '#C4B2E3', // lavender
  '#E7C697', // warm gold
  '#FFFFFF', // cream sparkle
];

export const SparkleCanvas: React.FC<SparkleCanvasProps> = ({
  burstTrigger = 0,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const ambientCount = Math.min(34, Math.max(18, Math.floor(width / 45)));
    if (particlesRef.current.length === 0) {
      for (let i = 0; i < ambientCount; i++) {
        particlesRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -0.15 - Math.random() * 0.25,
          radius: 1 + Math.random() * 1.8,
          alpha: 0.2 + Math.random() * 0.55,
          decay: 0,
          color: PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)],
          twinklePhase: Math.random() * Math.PI * 2,
          isBurst: false,
        });
      }
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.twinklePhase += 0.03;

        if (p.isBurst) {
          p.vy += 0.03;
          p.vx *= 0.985;
          p.alpha -= p.decay;
          if (p.alpha <= 0.01) continue;
        } else {
          if (p.y < -10) p.y = height + 10;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        const currentAlpha = p.isBurst
          ? p.alpha
          : p.alpha * (0.55 + 0.45 * Math.sin(p.twinklePhase));

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, currentAlpha));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        if (p.radius > 1.7) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(p.x - p.radius * 2, p.y);
          ctx.lineTo(p.x + p.radius * 2, p.y);
          ctx.moveTo(p.x, p.y - p.radius * 2);
          ctx.lineTo(p.x, p.y + p.radius * 2);
          ctx.stroke();
        }
        ctx.restore();

        nextParticles.push(p);
      }

      particlesRef.current = nextParticles;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (burstTrigger <= 0) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const cx = width / 2;
    const cy = height / 2;

    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.25;
      const speed = 1.8 + Math.random() * 4.4;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        radius: 1.4 + Math.random() * 2.4,
        alpha: 0.95,
        decay: 0.012 + Math.random() * 0.008,
        color: PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)],
        twinklePhase: Math.random() * Math.PI * 2,
        isBurst: true,
      });
    }
  }, [burstTrigger]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-10 ${className}`}
      aria-hidden="true"
    />
  );
};
