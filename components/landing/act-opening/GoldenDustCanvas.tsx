'use client';

import { useEffect, useRef } from 'react';

interface GoldenDustCanvasProps {
  active: boolean;
}

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  speed: number;
}

/**
 * Lightweight 60fps HTML5 Canvas rendering warm fairytale golden dust motes
 * drifting gently through sunlit library beams during & after the book fly-through.
 */
export function GoldenDustCanvas({ active }: GoldenDustCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const motes: Mote[] = Array.from({ length: 44 }, (_, i) => ({
      x: ((i * 97) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      r: 1.3 + (i % 4) * 0.85,
      vx: (i % 2 === 0 ? 1 : -1) * (0.004 + (i % 5) * 0.0018),
      vy: -(0.008 + (i % 4) * 0.0035),
      alpha: 0.28 + (i % 5) * 0.12,
      phase: i * 0.7,
      speed: 1.2 + (i % 4) * 0.45,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let last = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -0.04) m.y = 1.04;
        if (m.x < -0.04) m.x = 1.04;
        if (m.x > 1.04) m.x = -0.04;

        const twinkle = 0.55 + 0.45 * Math.sin(t * m.speed + m.phase);
        const a = m.alpha * twinkle;
        const px = m.x * width;
        const py = m.y * height;

        const grad = ctx.createRadialGradient(px, py, 0, px, py, m.r * 3.6);
        grad.addColorStop(0, `rgba(255, 248, 214, ${a.toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(242, 169, 24, ${(a * 0.55).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(242, 169, 24, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, m.r * 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}
