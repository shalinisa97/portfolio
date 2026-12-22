import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Menu, Sparkles, X } from 'lucide-react';
import { profile } from '../data/portfolioData';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Resume', href: '#resume' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ onReplayIntro }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="no-print fixed inset-x-0 top-0 z-[60] px-4 pt-3 sm:px-6 sm:pt-4">
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-4 py-2.5 transition-all duration-300 sm:px-5 ${
          scrolled
            ? 'glass-card-strong shadow-[0_14px_40px_rgba(12,15,42,0.52)]'
            : 'glass-card'
        }`}
      >
        {/* Brand */}
        <a href="#home" className="flex items-center gap-2.5 focus:outline-none">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-400 via-fuchsia-400 to-sky-400 font-display text-xs font-extrabold tracking-tight text-white shadow-[0_0_20px_rgba(255,110,199,0.55)]">
            {profile.initials}
          </span>
          <span className="hidden font-display text-sm font-semibold tracking-wide text-white sm:inline-block">
            {profile.displayName}
          </span>
        </a>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplayIntro}
            className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-pink-100 transition hover:bg-white/20 hover:text-white"
            title="Replay 3D Gift & Doll Welcome"
          >
            <Gift className="h-3.5 w-3.5 text-pink-300" />
            <span className="hidden sm:inline">Replay Welcome</span>
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="glass-pill flex h-9 w-9 items-center justify-center rounded-full text-white lg:hidden"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            className="glass-card-strong mx-auto mt-2.5 flex max-w-6xl flex-col gap-1 rounded-3xl p-4 lg:hidden"
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/15"
              >
                <span>{link.label}</span>
                <Sparkles className="h-3.5 w-3.5 text-pink-200/70" />
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
