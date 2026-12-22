import React, { useEffect, useState } from 'react';

const STARS = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  top: `${(i * 29) % 100}%`,
  left: `${(i * 47 + 13) % 100}%`,
  size: i % 5 === 0 ? 4 : i % 3 === 0 ? 3 : 2,
  delay: `${(i % 7) * 0.6}s`,
  duration: `${3 + (i % 4) * 1.1}s`,
  color: i % 2 === 0 ? '#ffd6f0' : '#bae6fd',
}));

export default function AmbientBackdrop() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY || 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Large frosted pink & blue aurora orbs */}
      <div
        className="animate-float-slow absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-pink-500/30 blur-[110px]"
        style={{ transform: `translate3d(0, ${scrollY * -0.06}px, 0)` }}
      />
      <div
        className="animate-float-slower absolute -right-28 top-16 h-[32rem] w-[32rem] rounded-full bg-sky-400/28 blur-[120px]"
        style={{ transform: `translate3d(0, ${scrollY * 0.05}px, 0)` }}
      />
      <div
        className="animate-float-slow absolute bottom-[-6rem] left-[18%] h-[26rem] w-[26rem] rounded-full bg-fuchsia-400/24 blur-[120px]"
        style={{ transform: `translate3d(0, ${scrollY * -0.04}px, 0)` }}
      />
      <div
        className="animate-float-slower absolute bottom-[12%] right-[14%] h-[22rem] w-[22rem] rounded-full bg-cyan-300/22 blur-[105px]"
        style={{ transform: `translate3d(0, ${scrollY * -0.07}px, 0)` }}
      />

      {/* Subtle floating glass rings for 3D depth */}
      <div
        className="absolute right-[8%] top-[24%] hidden h-44 w-44 rounded-full border border-white/20 bg-gradient-to-br from-pink-300/10 to-sky-300/10 shadow-[inset_0_0_24px_rgba(255,255,255,0.16)] backdrop-blur-sm md:block"
        style={{
          transform: `translate3d(0, ${scrollY * 0.08}px, 0) rotateX(62deg) rotateY(-22deg)`,
        }}
      />
      <div
        className="absolute left-[5%] top-[58%] hidden h-32 w-32 rounded-full border border-pink-200/25 bg-gradient-to-tr from-sky-300/12 to-pink-300/12 shadow-[inset_0_0_20px_rgba(255,255,255,0.14)] backdrop-blur-sm lg:block"
        style={{
          transform: `translate3d(0, ${scrollY * -0.06}px, 0) rotateX(55deg) rotateY(32deg)`,
        }}
      />

      {/* Faint diagonal luminous grid */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Twinkling starfield */}
      {STARS.map((star) => (
        <span
          key={star.id}
          className="animate-pulse-soft absolute rounded-full"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            backgroundColor: star.color,
            boxShadow: `0 0 ${star.size * 4}px ${star.color}`,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        />
      ))}
    </div>
  );
}
