import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Code2,
  Compass,
  Cpu,
  DoorOpen,
  ExternalLink,
  FileText,
  FolderGit2,
  Gift,
  Github,
  GraduationCap,
  Layers,
  LineChart,
  Linkedin,
  Mail,
  MapPin,
  MessageSquareHeart,
  Mic,
  Presentation,
  Puzzle,
  Rocket,
  RotateCw,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  defaultCertificates,
  education,
  highlights,
  profile,
  projects,
  skills,
} from './data/portfolioData';
import AmbientBackdrop from './components/AmbientBackdrop';
import SparkCanvas, { emitSparkBurst } from './components/SparkCanvas';
import ScrollProgressRail from './components/ScrollProgressRail';
import GiftDollIntro from './components/GiftDollIntro';
import Navbar from './components/Navbar';
import FlipTile from './components/FlipTile';
import PMDSSpotlight from './components/PMDSSpotlight';
import VerticalCertCarousel from './components/VerticalCertCarousel';
import ResumeSection from './components/ResumeSection';
import ContactSection from './components/ContactSection';
import ToastStack from './components/Toast';

const ICONS = {
  GraduationCap,
  Award,
  Sparkles,
  Mic,
  Compass,
  Layers,
  LineChart,
  MessageSquareHeart,
  Rocket,
  Puzzle,
  Terminal,
  Cpu,
  Code2,
  FileText,
  Presentation,
  DoorOpen,
  FolderGit2,
};

const CERTS_STORAGE_KEY = 'shalini_portfolio_certificates_v2';

function SectionHeader({ eyebrow, title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.55 }}
      className="mx-auto mb-10 max-w-2xl text-center"
    >
      <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-[11px] font-semibold uppercase tracking-widest text-pink-100">
        <Sparkles className="h-3 w-3 text-sky-300" />
        {eyebrow}
      </span>
      <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
        <span className="gradient-text">{title}</span>
      </h2>
      {subtitle && <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">{subtitle}</p>}
    </motion.div>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [skillFilter, setSkillFilter] = useState('All');
  const [toasts, setToasts] = useState([]);

  const [certificates, setCertificates] = useState(() => {
    try {
      const saved = localStorage.getItem(CERTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage read errors
    }
    return defaultCertificates;
  });

  useEffect(() => {
    try {
      localStorage.setItem(CERTS_STORAGE_KEY, JSON.stringify(certificates));
    } catch {
      // ignore quota errors
    }
  }, [certificates]);

  const notify = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const handleEnterPortfolio = useCallback(() => {
    setShowIntro(false);
    setTimeout(() => {
      emitSparkBurst(window.innerWidth / 2, window.innerHeight * 0.35, 28, 1.8);
    }, 200);
  }, []);

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setShowIntro(true);
  };

  const filteredSkills =
    skillFilter === 'All' ? skills : skills.filter((s) => s.category === skillFilter);

  return (
    <div className="relative min-h-screen overflow-x-clip text-white">
      {/* Persistent Dreamy Pink & Blue Aurora Backdrop */}
      <AmbientBackdrop />

      {/* Pointer, Touch & Scrollbar Spark Trail Canvas */}
      <SparkCanvas />

      {/* Interactive Right-Edge Glass Scroll Rail */}
      {!showIntro && <ScrollProgressRail />}

      {/* 3D Gift Box & Cute Doll Auto Welcome Intro */}
      <AnimatePresence>
        {showIntro && (
          <GiftDollIntro
            onEnter={handleEnterPortfolio}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((v) => !v)}
          />
        )}
      </AnimatePresence>

      {/* Main Single-Page Portfolio */}
      <div className="relative z-10">
        <Navbar onReplayIntro={handleReplayIntro} />

        <main className="px-4 pb-20 pt-28 sm:px-6 lg:px-8">
          {/* 1) HERO SECTION */}
          <section
            id="home"
            className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-6xl flex-col items-center justify-center gap-12 py-8 lg:flex-row lg:items-center lg:gap-10"
          >
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="flex-1 text-center lg:text-left"
            >
              <span className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-pink-100">
                <span className="h-2 w-2 rounded-full bg-gradient-to-r from-pink-400 to-sky-400 shadow-[0_0_10px_#ff6ec7]" />
                {profile.statusPill}
              </span>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Hi, I&apos;m <br className="hidden sm:block" />
                <span className="gradient-text">{profile.fullName}</span>
              </h1>

              <p className="mt-4 font-display text-lg font-semibold text-sky-100 sm:text-xl">
                {profile.headline}
              </p>
              <p className="mt-1 text-sm font-medium text-pink-200/90">{profile.subHeadline}</p>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base lg:mx-0">
                {profile.tagline}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <a
                  href="#projects"
                  className="btn-gradient inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
                >
                  <span>Explore My Work</span>
                  <ArrowDown className="h-4 w-4" />
                </a>
                <a
                  href="#certifications"
                  className="glass-pill inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <Award className="h-4 w-4 text-pink-200" />
                  <span>Certifications</span>
                </a>
                <a
                  href="#resume"
                  className="glass-pill inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-sky-100 transition hover:bg-white/20"
                >
                  <FileText className="h-4 w-4 text-sky-300" />
                  <span>View Resume</span>
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-4 text-xs text-white/75 lg:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-pink-300" />
                  {profile.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                  Scroll &amp; click anywhere to spark
                </span>
              </div>
            </motion.div>

            {/* Right Interactive 3D Glass Hero Flip Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.12 }}
              className="w-full max-w-sm shrink-0"
            >
              <FlipTile
                accent="lavender"
                heightClass="h-[360px]"
                soundEnabled={soundEnabled}
                ariaLabel="Flip Shalini's profile vibe tile"
                front={
                  <div className="flex h-full flex-col items-center justify-between text-center">
                    <div className="flex w-full items-center justify-between text-[11px] font-medium text-white/70">
                      <span className="flex gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-pink-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-purple-300" />
                        <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                      </span>
                      <span className="font-mono">shalini.dev</span>
                    </div>

                    <div className="relative flex flex-col items-center">
                      <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-white/50 bg-gradient-to-br from-pink-400 via-fuchsia-400 to-sky-400 font-display text-3xl font-extrabold text-white shadow-[0_0_40px_rgba(255,110,199,0.55),0_0_55px_rgba(56,189,248,0.4)]">
                        {profile.initials}
                      </div>
                      <p className="mt-4 font-script text-3xl text-pink-100">Hello, welcome!</p>
                      <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                        {profile.vibeWords.map((w) => (
                          <span
                            key={w}
                            className="rounded-full border border-white/30 bg-white/15 px-3 py-0.5 text-[11px] font-semibold text-white"
                          >
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-100/85">
                      <RotateCw className="h-3.5 w-3.5" />
                      Tap card to flip in 3D
                    </span>
                  </div>
                }
                back={
                  <div className="flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="glass-pill rounded-full px-3 py-0.5 text-[10px] font-semibold uppercase text-pink-100">
                        Snapshot
                      </span>
                      <Sparkles className="h-4 w-4 text-sky-300" />
                    </div>

                    <pre className="overflow-x-auto rounded-2xl border border-white/20 bg-[#0d102a]/70 p-4 font-mono text-xs leading-relaxed text-sky-100">
{`const shalini = {
  role: "Aspiring PM & DS",
  base: "Coimbatore, TN",
  voice: "Public Speaker",
  scores: {
    "10th": "99%",
    "12th": "96.7%"
  },
  stack: ["Python", "C", "C++"]
};`}
                    </pre>

                    <div className="flex items-center justify-between text-xs text-white/75">
                      <span>Always curious &amp; bold</span>
                      <span className="inline-flex items-center gap-1 text-pink-200">
                        <RotateCw className="h-3 w-3" /> Flip back
                      </span>
                    </div>
                  </div>
                }
              />
            </motion.div>
          </section>

          {/* PM × DS SPOTLIGHT */}
          <section className="py-10">
            <PMDSSpotlight />
          </section>

          {/* 2) ABOUT ME & EDUCATION */}
          <section id="about" className="mx-auto max-w-6xl scroll-mt-28 py-20">
            <SectionHeader
              eyebrow="About Me"
              title="Curious Mind, Bold Voice"
              subtitle="First-year undergraduate blending public speaking, technology, coding, and data curiosity."
            />

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Story Panel */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
                className="glass-card-strong gradient-border-sheen flex flex-col justify-between rounded-[2rem] p-7 lg:col-span-5"
              >
                <div className="space-y-4">
                  {profile.aboutParagraphs.map((para, i) => (
                    <p key={i} className="text-sm leading-relaxed text-white/85 sm:text-base">
                      {para}
                    </p>
                  ))}
                </div>

                <div className="mt-6 border-t border-white/15 pt-5">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-pink-200">
                    Areas of Interest
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.map((item) => (
                      <span
                        key={item}
                        className="glass-pill rounded-full px-3 py-1 text-xs font-medium text-white/90"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Highlights 3D Flip Grid */}
              <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
                {highlights.map((h) => {
                  const Icon = ICONS[h.icon] || Sparkles;
                  return (
                    <FlipTile
                      key={h.id}
                      accent={h.accent}
                      heightClass="h-56"
                      soundEnabled={soundEnabled}
                      ariaLabel={`Flip ${h.title} card`}
                      front={
                        <>
                          <div className="flex items-start justify-between">
                            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white shadow-inner">
                              <Icon className="h-6 w-6" />
                            </span>
                            <span className="glass-pill rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-pink-100">
                              {h.tag}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-display text-xl font-bold text-white">{h.title}</h3>
                            <p className="mt-1 text-xs text-white/75">{h.frontNote}</p>
                            <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-sky-200/85">
                              <RotateCw className="h-3 w-3" /> Tap to flip
                            </span>
                          </div>
                        </>
                      }
                      back={
                        <>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-pink-200">
                            {h.title}
                          </span>
                          <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
                            {h.backDetail}
                          </p>
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-200">
                            <RotateCw className="h-3 w-3" /> Tap to flip back
                          </span>
                        </>
                      }
                    />
                  );
                })}
              </div>
            </div>

            {/* Education 3D Flip Tiles */}
            <div className="mt-12">
              <h3 className="mb-5 text-center font-display text-2xl font-bold text-white sm:text-left">
                Education Milestones
              </h3>
              <div className="grid gap-5 md:grid-cols-3">
                {education.map((edu) => {
                  const Icon = ICONS[edu.icon] || GraduationCap;
                  return (
                    <FlipTile
                      key={edu.id}
                      accent={edu.accent}
                      heightClass="h-64"
                      soundEnabled={soundEnabled}
                      ariaLabel={`Flip ${edu.level} education card`}
                      front={
                        <>
                          <div className="flex items-start justify-between gap-2">
                            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/15">
                              <Icon className="h-6 w-6 text-white" />
                            </span>
                            <span className="rounded-full bg-gradient-to-r from-pink-400/80 to-sky-400/80 px-3 py-1 font-display text-sm font-extrabold text-white shadow">
                              {edu.score}
                            </span>
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-200">
                              {edu.scoreLabel}
                            </p>
                            <h4 className="mt-1 font-display text-xl font-bold text-white">
                              {edu.level}
                            </h4>
                            <p className="mt-1 text-xs leading-snug text-white/80">
                              {edu.institution}
                            </p>
                            <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-pink-200">
                              <RotateCw className="h-3 w-3" /> Tap for highlights
                            </span>
                          </div>
                        </>
                      }
                      back={
                        <>
                          <h4 className="font-display text-base font-bold text-pink-100">
                            {edu.level} • {edu.score}
                          </h4>
                          <p className="text-xs leading-relaxed text-white/85">{edu.summary}</p>
                          <ul className="space-y-1 text-[11px] text-sky-100/90">
                            {edu.highlights.map((pt) => (
                              <li key={pt}>✦ {pt}</li>
                            ))}
                          </ul>
                        </>
                      }
                    />
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3) SKILLS (3D Flip Tile Cards) */}
          <section id="skills" className="mx-auto max-w-6xl scroll-mt-28 py-20">
            <SectionHeader
              eyebrow="Skills & Toolkit"
              title="3D Skill Tiles"
              subtitle="Tap any glassy tile to flip it and discover how I use each strength as an aspiring Product Manager & Data Scientist."
            />

            <div className="mb-8 flex flex-wrap justify-center gap-2">
              {['All', 'Core & Soft Skills', 'Technical Skills'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSkillFilter(tab)}
                  className={`rounded-full px-5 py-2 text-xs font-semibold transition sm:text-sm ${
                    skillFilter === tab
                      ? 'btn-gradient text-white'
                      : 'glass-pill text-white/80 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {filteredSkills.map((skill) => {
                const Icon = ICONS[skill.icon] || Sparkles;
                return (
                  <FlipTile
                    key={skill.id}
                    accent={skill.accent}
                    heightClass="h-56"
                    soundEnabled={soundEnabled}
                    ariaLabel={`Flip ${skill.name} skill tile`}
                    front={
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/30 bg-white/15">
                            <Icon className="h-5 w-5 text-white" />
                          </span>
                          <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[10px] font-medium text-pink-100">
                            {skill.tag}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-bold text-white">
                            {skill.name}
                          </h3>
                          <p className="mt-1 text-xs text-white/75">{skill.shortDesc}</p>
                          <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium text-sky-200/85">
                            <RotateCw className="h-3 w-3" /> Flip tile
                          </span>
                        </div>
                      </>
                    }
                    back={
                      <>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          {skill.category}
                        </span>
                        <p className="text-xs leading-relaxed text-white/90">
                          {skill.application}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-pink-200">
                          <RotateCw className="h-3 w-3" /> Flip back
                        </span>
                      </>
                    }
                  />
                );
              })}
            </div>
          </section>

          {/* 4) PROJECTS (3D Flip Tile Cards) */}
          <section id="projects" className="mx-auto max-w-6xl scroll-mt-28 py-20">
            <SectionHeader
              eyebrow="Projects"
              title="Featured Builds"
              subtitle="Flip each 3D glass card to explore the concept and jump straight to the GitHub repository."
            />

            <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
              {projects.map((proj) => {
                const Icon = ICONS[proj.icon] || FolderGit2;
                return (
                  <FlipTile
                    key={proj.id}
                    accent={proj.accent}
                    heightClass="h-80"
                    soundEnabled={soundEnabled}
                    ariaLabel={`Flip ${proj.title} project card`}
                    front={
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/35 bg-gradient-to-br from-pink-400/35 to-sky-400/35 text-white shadow-lg">
                            <Icon className="h-7 w-7" />
                          </span>
                          <span className="glass-pill rounded-full px-3 py-1 text-[11px] font-semibold text-pink-100">
                            {proj.category}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-display text-2xl font-bold text-white">
                            {proj.title}
                          </h3>
                          <p className="mt-2 text-sm text-white/80">{proj.shortSummary}</p>
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {proj.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-100"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-white/75">
                          <span>{proj.status}</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-pink-200">
                            <RotateCw className="h-3.5 w-3.5" /> Tap to flip
                          </span>
                        </div>
                      </>
                    }
                    back={
                      <>
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                              {proj.category}
                            </span>
                            <Github className="h-4 w-4 text-white/75" />
                          </div>
                          <h3 className="mt-2 font-display text-2xl font-bold text-white">
                            {proj.title}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-white/85">
                            {proj.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-gradient inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white"
                          >
                            <Github className="h-3.5 w-3.5" />
                            Open on GitHub
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <button
                            type="button"
                            data-stop-flip="true"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.currentTarget.closest('.flip-scene')?.click();
                            }}
                            className="inline-flex items-center gap-1 text-xs font-medium text-pink-200 hover:text-white"
                          >
                            <RotateCw className="h-3 w-3" /> Flip back
                          </button>
                        </div>
                      </>
                    }
                  />
                );
              })}
            </div>

            <div className="mt-8 text-center">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="glass-pill inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Github className="h-4 w-4 text-pink-200" />
                View Full GitHub Profile ({profile.githubHandle})
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>

          {/* 5) VERTICAL UP-TO-DOWN 3D CERTIFICATIONS MANAGER */}
          <section id="certifications" className="mx-auto max-w-6xl scroll-mt-28 py-20">
            <SectionHeader
              eyebrow="Certifications"
              title="Vertical 3D Certificate Orbit"
              subtitle="Add unlimited certificates with names, photos, or links — watch them orbit smoothly from up to down in 3D and stay saved automatically."
            />
            <VerticalCertCarousel
              certificates={certificates}
              onSaveCertificates={setCertificates}
              notify={notify}
            />
          </section>

          {/* 6) RESUME / CV PREVIEW */}
          <section id="resume" className="mx-auto max-w-6xl scroll-mt-28 py-20">
            <SectionHeader
              eyebrow="Resume"
              title="Curriculum Vitae"
              subtitle="Always up to date with every certificate you add — click Print / Save as PDF anytime."
            />
            <ResumeSection certificates={certificates} />
          </section>

          {/* 7) CONTACT */}
          <section id="contact" className="mx-auto max-w-6xl scroll-mt-28 py-20">
            <SectionHeader
              eyebrow="Contact"
              title="Start a Conversation"
              subtitle="Whether it's product ideas, data science, collaborations, or speaking invitations — I'd love to connect."
            />
            <ContactSection notify={notify} />
          </section>
        </main>

        {/* FOOTER */}
        <footer className="no-print border-t border-white/15 bg-[#0c0e24]/45 px-4 py-8 backdrop-blur-xl sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-3 text-sm text-white/80">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-pink-400 to-sky-400 font-display text-[11px] font-extrabold text-white">
                {profile.initials}
              </span>
              <span>
                Designed &amp; Built for <strong className="text-white">{profile.displayName}</strong>{' '}
                ✨
              </span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`mailto:${profile.email}`}
                className="glass-pill flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:text-pink-200"
                aria-label="Email Shalini"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="glass-pill flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:text-sky-200"
                aria-label="LinkedIn Profile"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="glass-pill flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:text-white"
                aria-label="GitHub Profile"
              >
                <Github className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={handleReplayIntro}
                className="glass-pill flex h-9 w-9 items-center justify-center rounded-full text-pink-200 transition hover:text-white"
                title="Replay 3D Gift & Doll Intro"
                aria-label="Replay welcome intro"
              >
                <Gift className="h-4 w-4" />
              </button>
              <a
                href="#home"
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                Top
              </a>
            </div>
          </div>
        </footer>
      </div>

      {/* Toast Notifications */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
