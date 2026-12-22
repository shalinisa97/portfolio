import React, { useEffect, useRef, useState } from 'react';
import { emitSparkBurst } from './SparkCanvas';

export default function ScrollProgressRail() {
  const [progress, setProgress] = useState(0);
  const draggingRef = useRef(false);
  const railRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setProgress(ratio);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const scrollToClientY = (clientY) => {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: ratio * maxScroll, behavior: 'auto' });
    emitSparkBurst(rect.left + rect.width / 2, clientY, 10, 1.35);
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!draggingRef.current) return;
      scrollToClientY(e.clientY);
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div
      className="no-print fixed right-2.5 top-1/2 z-[70] hidden h-56 -translate-y-1/2 select-none flex-col items-center sm:flex"
      aria-label="Interactive spark scroll rail"
    >
      <div
        ref={railRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          scrollToClientY(e.clientY);
        }}
        title="Touch or drag to scroll with sparks"
        className="relative h-full w-2.5 cursor-pointer rounded-full border border-white/30 bg-white/10 backdrop-blur-md shadow-[0_0_16px_rgba(255,110,199,0.28)]"
      >
        <div
          className="absolute inset-x-0 top-0 rounded-full bg-gradient-to-b from-pink-400 via-purple-300 to-sky-400"
          style={{ height: `${Math.max(8, progress * 100)}%` }}
        />
        <span
          className="pointer-events-none absolute left-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80 bg-gradient-to-br from-pink-300 via-white to-sky-300 shadow-[0_0_18px_rgba(255,110,199,0.9),0_0_24px_rgba(56,189,248,0.8)] transition-transform duration-150"
          style={{ top: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}
