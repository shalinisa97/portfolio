import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, Compass, Sparkles } from 'lucide-react';
import { pmSteps } from '../data/portfolioData';

const METRIC_SERIES = {
  Curiosity: [24, 38, 50, 62, 74, 88, 96],
  Impact: [18, 30, 44, 58, 70, 82, 92],
  'Data Fluency': [16, 26, 40, 56, 68, 84, 94],
};

export default function PMDSSpotlight() {
  const [activeMetric, setActiveMetric] = useState('Curiosity');
  const [activeStep, setActiveStep] = useState(pmSteps[0]);
  const points = METRIC_SERIES[activeMetric];

  const width = 320;
  const height = 100;
  const coords = points.map((val, i) => ({
    x: (i / (points.length - 1)) * (width - 20) + 10,
    y: height - (val / 100) * (height - 20) - 8,
  }));

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6 }}
      className="glass-card-strong gradient-border-sheen mx-auto grid max-w-6xl gap-6 rounded-[2rem] p-6 md:grid-cols-12 md:p-8"
    >
      {/* Left: Product Manager Thinking Loop */}
      <div className="flex flex-col justify-between md:col-span-7">
        <div>
          <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-pink-100">
            <Compass className="h-3.5 w-3.5 text-pink-300" />
            Product Manager × Data Scientist Mindset
          </span>
          <h3 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
            How I Approach <span className="gradient-text">Big Ideas</span>
          </h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
            Tap any stage below to see how curiosity, structured communication, and data intuition
            come together in the way I think and learn.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {pmSteps.map((step, idx) => {
            const selected = activeStep.key === step.key;
            return (
              <React.Fragment key={step.key}>
                <button
                  type="button"
                  onClick={() => setActiveStep(step)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    selected
                      ? `bg-gradient-to-r ${step.color} text-slate-950 shadow-[0_0_20px_rgba(255,110,199,0.45)]`
                      : 'glass-pill text-white/85 hover:bg-white/20'
                  }`}
                >
                  {step.label}
                </button>
                {idx < pmSteps.length - 1 && (
                  <ArrowRight className="hidden h-3.5 w-3.5 text-white/40 sm:inline-block" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-white/20 bg-white/10 p-4 text-sm text-white/90">
          <span className="font-semibold text-pink-200">{activeStep.label}:</span> {activeStep.note}
        </div>
      </div>

      {/* Right: Growth Curve Visual */}
      <div className="flex flex-col justify-between rounded-3xl border border-white/20 bg-gradient-to-br from-white/10 via-pink-500/10 to-sky-400/10 p-5 md:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <BarChart3 className="h-4 w-4 text-sky-300" />
            Growth Trajectory
          </div>
          <Sparkles className="h-4 w-4 text-pink-300" />
        </div>

        <div className="my-3 flex flex-wrap gap-1.5">
          {Object.keys(METRIC_SERIES).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setActiveMetric(name)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                activeMetric === name
                  ? 'bg-white/25 text-white ring-1 ring-white/50'
                  : 'bg-white/5 text-white/70 hover:bg-white/15 hover:text-white'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="h-28 w-full overflow-visible">
          <defs>
            <linearGradient id="curveStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff6ec7" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
            <linearGradient id="curveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff6ec7" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#curveFill)" />
          <motion.path
            key={activeMetric}
            d={linePath}
            fill="none"
            stroke="url(#curveStroke)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
          />
          {coords.map((c, idx) => (
            <circle
              key={idx}
              cx={c.x}
              cy={c.y}
              r={idx === coords.length - 1 ? 5 : 3.2}
              fill={idx % 2 === 0 ? '#ffd1ec' : '#bae6fd'}
              className="drop-shadow-[0_0_8px_rgba(255,110,199,0.9)]"
            />
          ))}
        </svg>

        <p className="mt-1 text-[11px] text-white/65">
          Illustrative mindset curve: compounding curiosity, speaking confidence &amp; technical depth.
        </p>
      </div>
    </motion.div>
  );
}
