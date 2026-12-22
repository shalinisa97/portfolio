import React, { useEffect, useRef } from 'react';

const COLORS = [
  '#ff6ec7', // rose pink glow
  '#ffb3e6', // cotton candy pink
  '#f472b6', // blush magenta
  '#38bdf8', // sky blue
  '#7dd3fc', // ice blue
  '#c084fc', // soft lavender
  '#ffffff', // starlight white
];

/**
 * Helper to trigger a localized spark burst from anywhere in the app.
 */
export function emitSparkBurst(x, y, count = 18, spread = 1) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('shalini-spark-burst', {
      detail: { x, y, count, spread },
    })
  );
}

export default function SparkCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particles = [];
    const MAX_PARTICLES = 260;

    const spawn = (x, y, count = 4, speedScale = 1, biasX = 0, biasY = -0.3) => {
      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) {
          particles.shift();
        }
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.7 + Math.random() * 2.8) * speedScale;
        const isStar = Math.random() < 0.42;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed + biasX,
          vy: Math.sin(angle) * speed + biasY,
          size: isStar ? 2.6 + Math.random() * 3.8 : 1.4 + Math.random() * 2.8,
          alpha: 0.95,
          decay: 0.016 + Math.random() * 0.022,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          isStar,
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.14,
        });
      }
    };

    const drawStar = (cx, cy, spikes, outerR, innerR, rotation) => {
      let rot = (Math.PI / 2) * 3 + rotation;
      const step = Math.PI / spikes;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      for (let i = 0; i < spikes; i++) {
        ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
        rot += step;
        ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
        rot += step;
      }
      ctx.closePath();
      ctx.fill();
    };

    let lastPointerTime = 0;
    const onPointerMove = (e) => {
      const now = performance.now();
      if (now - lastPointerTime < 16) return;
      lastPointerTime = now;
      const isNearScrollbar = e.clientX > width - 38;
      spawn(
        e.clientX,
        e.clientY,
        isNearScrollbar ? 6 : 2,
        isNearScrollbar ? 1.25 : 0.72,
        isNearScrollbar ? -1.1 : 0,
        -0.25
      );
    };

    const onPointerDown = (e) => {
      spawn(e.clientX, e.clientY, 14, 1.35, 0, -0.4);
    };

    const onTouchMove = (e) => {
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      spawn(touch.clientX, touch.clientY, 4, 0.95, 0, -0.45);
    };

    let lastScrollY = window.scrollY;
    let lastScrollTime = 0;
    const onScroll = () => {
      const now = performance.now();
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (now - lastScrollTime < 22) return;
      lastScrollTime = now;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, currentY / maxScroll));
      const thumbY = 26 + ratio * Math.max(40, height - 52);
      const intensity = Math.min(2.2, Math.max(0.8, Math.abs(delta) / 28));
      const dirBias = delta >= 0 ? -0.9 : 0.9;

      // Primary spark shower right beside the scrollbar thumb
      spawn(width - 14, thumbY, Math.round(5 * intensity), intensity, -2.0, dirBias);
      // Secondary twinkling trail near the right edge
      if (Math.random() < 0.7) {
        spawn(
          width - 28 - Math.random() * 60,
          thumbY + (Math.random() - 0.5) * 32,
          2,
          0.9,
          -0.6,
          dirBias * 0.6
        );
      }
    };

    const onBurstEvent = (e) => {
      const { x, y, count = 16, spread = 1 } = e.detail || {};
      if (typeof x === 'number' && typeof y === 'number') {
        spawn(x, y, count, spread, 0, -0.5);
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('shalini-spark-burst', onBurstEvent);

    let rafId;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy *= 0.965;
        p.vy += 0.018;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.isStar ? 14 : 10;

        if (p.isStar) {
          drawStar(p.x, p.y, 4, p.size, p.size * 0.36, p.rotation);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('shalini-spark-burst', onBurstEvent);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[95]"
    />
  );
}
