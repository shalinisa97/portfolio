import React, { useRef, useState } from 'react';
import { emitSparkBurst } from './SparkCanvas';
import { playSoftFlip } from '../utils/sound';

const ACCENT_MAP = {
  pink: 'from-pink-400/28 via-fuchsia-400/18 to-white/10',
  blue: 'from-sky-400/28 via-cyan-300/18 to-white/10',
  lavender: 'from-purple-400/26 via-pink-300/18 to-sky-300/16',
};

/**
 * Tactile 3D glassy flip card with pointer-tracked hover tilt & spark burst on flip.
 */
export default function FlipTile({
  front,
  back,
  accent = 'pink',
  heightClass = 'h-64',
  soundEnabled = false,
  className = '',
  ariaLabel = 'Flip card for more details',
}) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const containerRef = useRef(null);

  const handleMove = (e) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 10,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const toggleFlip = (e) => {
    // Allow clickable links/buttons inside the back face without immediately flipping
    if (e.target.closest('a, button[data-stop-flip="true"]')) {
      return;
    }
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const cx = e.clientX || rect.left + rect.width / 2;
      const cy = e.clientY || rect.top + rect.height / 2;
      emitSparkBurst(cx, cy, 14, 1.1);
    }
    if (soundEnabled) playSoftFlip();
    setFlipped((v) => !v);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFlip(e);
    }
  };

  const accentGradient = ACCENT_MAP[accent] || ACCENT_MAP.pink;

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={ariaLabel}
      onClick={toggleFlip}
      onKeyDown={handleKeyDown}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`flip-scene group cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300/80 rounded-3xl ${heightClass} ${className}`}
      style={{
        transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 0.22s ease-out',
      }}
    >
      <div className={`flip-card-inner ${flipped ? 'is-flipped' : ''}`}>
        {/* Front Face */}
        <div
          className={`flip-face glass-card gradient-border-sheen flex flex-col justify-between bg-gradient-to-br p-6 ${accentGradient}`}
        >
          {front}
        </div>

        {/* Back Face */}
        <div
          className={`flip-face flip-face-back glass-card-strong gradient-border-sheen flex flex-col justify-between bg-gradient-to-br p-6 ${accentGradient}`}
        >
          {back}
        </div>
      </div>
    </div>
  );
}
