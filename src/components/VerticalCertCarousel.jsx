import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Grid,
  ImagePlus,
  Orbit,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { starterCategories } from '../data/portfolioData';
import { emitSparkBurst } from './SparkCanvas';

const EMPTY_FORM = {
  id: null,
  title: '',
  issuer: '',
  date: '',
  category: 'Technical',
  description: '',
  credentialUrl: '',
  imageDataUrl: '',
};

const STARTER_SLOTS = [
  {
    id: '__slot-1',
    isPlaceholder: true,
    title: 'Your First Certificate',
    issuer: 'Click "+ Add Certificate" to showcase it here',
    category: 'Vertical 3D Slot',
    date: 'Add Anytime',
    description: 'Supports unlimited certificates — saved safely in your browser with image upload or credential link.',
  },
  {
    id: '__slot-2',
    isPlaceholder: true,
    title: 'Public Speaking & Awards',
    issuer: 'Stage talks, debates & leadership honors',
    category: 'Vertical 3D Slot',
    date: 'Add Anytime',
    description: 'Upload a certificate photo or link and watch it spin smoothly from up to down in 3D!',
  },
  {
    id: '__slot-3',
    isPlaceholder: true,
    title: 'Data Science & AI Badges',
    issuer: 'Courses, bootcamps & hackathons',
    category: 'Vertical 3D Slot',
    date: 'Add Anytime',
    description: 'Filter your collection by category, edit entries anytime, and export a JSON backup.',
  },
  {
    id: '__slot-4',
    isPlaceholder: true,
    title: 'Add Unlimited Certificates',
    issuer: 'No limit — add as many as you earn',
    category: 'Vertical 3D Slot',
    date: 'Add Anytime',
    description: 'Every certificate you add also syncs straight into your printable Resume / CV preview below.',
  },
];

export default function VerticalCertCarousel({ certificates, onSaveCertificates, notify }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState('wheel'); // wheel | grid
  const [isPaused, setIsPaused] = useState(false);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [angle, setAngle] = useState(0); // X-axis rotation angle in degrees (up -> down!)
  const [direction, setDirection] = useState(1); // 1 = top-to-bottom front face motion, -1 = reverse

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [viewerCert, setViewerCert] = useState(null);
  const importInputRef = useRef(null);
  const lastFrameRef = useRef(performance.now());

  const categories = useMemo(() => {
    const custom = Array.from(new Set(certificates.map((c) => c.category).filter(Boolean)));
    return ['All', ...custom];
  }, [certificates]);

  const filteredCerts = useMemo(() => {
    if (selectedCategory === 'All') return certificates;
    return certificates.filter((c) => c.category === selectedCategory);
  }, [certificates, selectedCategory]);

  // Build wheel items (minimum 4 slots so the vertical 3D cylinder always looks lush & cylindrical)
  const wheelItems = useMemo(() => {
    const source = filteredCerts.length > 0 ? filteredCerts : STARTER_SLOTS;
    if (source.length >= 4) return source;
    const repeated = [];
    let idx = 0;
    while (repeated.length < 4) {
      repeated.push({ ...source[idx % source.length], __wheelKey: `${source[idx % source.length].id}-${repeated.length}` });
      idx++;
    }
    return repeated;
  }, [filteredCerts]);

  const stepAngle = 360 / Math.max(wheelItems.length, 4);
  // Radius expands gently with more cards so all 8+ certificates orbit with crisp vertical spacing
  const radius = Math.min(360, Math.max(215, Math.round((192 * wheelItems.length) / (2 * Math.PI) + 18)));

  // Smooth continuous VERTICAL (X-axis) rotation loop: rotates TOP → BOTTOM on front face
  useEffect(() => {
    if (viewMode !== 'wheel') return;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId;
    lastFrameRef.current = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;
      if (!isPaused && !isHoverPaused) {
        // Negative X rotation moves front cards downward (UP → DOWN)!
        setAngle((prev) => prev - direction * dt * 20);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, isHoverPaused, direction, viewMode]);

  const rotateStep = (dir) => {
    // dir: 'down' moves front cards top-to-bottom (-stepAngle); 'up' moves bottom-to-top (+stepAngle)
    setDirection(dir === 'down' ? 1 : -1);
    setAngle((prev) => prev + (dir === 'down' ? -stepAngle : stepAngle));
    emitSparkBurst(window.innerWidth / 2, window.innerHeight * 0.5, 10, 0.9);
  };

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEditModal = (cert) => {
    setForm({
      id: cert.id,
      title: cert.title || '',
      issuer: cert.issuer || '',
      date: cert.date || '',
      category: cert.category || 'Technical',
      description: cert.description || '',
      credentialUrl: cert.credentialUrl || '',
      imageDataUrl: cert.imageDataUrl || '',
    });
    setViewerCert(null);
    setFormOpen(true);
  };

  const handleImageFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Please upload an image file (PNG, JPG, WebP).', 'info');
      return;
    }
    if (file.size > 4.5 * 1024 * 1024) {
      notify('Image is large — please choose a file under 4.5 MB so it saves smoothly.', 'info');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, imageDataUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      notify('Please enter a certificate name.', 'info');
      return;
    }
    const payload = {
      id: form.id || `cert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: form.title.trim(),
      issuer: form.issuer.trim() || 'Issuing Organization',
      date: form.date.trim() || new Date().getFullYear().toString(),
      category: form.category.trim() || 'Other',
      description: form.description.trim(),
      credentialUrl: form.credentialUrl.trim(),
      imageDataUrl: form.imageDataUrl || '',
      updatedAt: new Date().toISOString(),
    };

    const next = form.id
      ? certificates.map((c) => (c.id === form.id ? payload : c))
      : [payload, ...certificates];

    onSaveCertificates(next);
    setFormOpen(false);
    setForm(EMPTY_FORM);
    setSelectedCategory('All');
    emitSparkBurst(window.innerWidth / 2, window.innerHeight * 0.45, 22, 1.5);
    notify(form.id ? 'Certificate updated ✨' : 'Certificate added to your 3D wheel! ✨', 'spark');
  };

  const handleDelete = (id) => {
    const next = certificates.filter((c) => c.id !== id);
    onSaveCertificates(next);
    setViewerCert(null);
    notify('Certificate removed.', 'info');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(certificates, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shalini-certificates.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported certificates JSON backup!', 'success');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error('Invalid JSON array');
        const cleaned = parsed
          .filter((item) => item && typeof item.title === 'string')
          .map((item) => ({
            id: item.id || `cert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            title: item.title,
            issuer: item.issuer || '',
            date: item.date || '',
            category: item.category || 'Other',
            description: item.description || '',
            credentialUrl: item.credentialUrl || '',
            imageDataUrl: item.imageDataUrl || '',
          }));
        onSaveCertificates(cleaned);
        notify(`Imported ${cleaned.length} certificate(s)!`, 'spark');
      } catch {
        notify('Could not read JSON file. Please pick an exported certificate backup.', 'info');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      {/* Toolbar: Add, Export/Import, Category Filters, View Switcher */}
      <div className="glass-card mx-auto flex max-w-6xl flex-col gap-4 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openAddModal}
              className="btn-gradient inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Add Certificate
            </button>

            <span className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-sky-100">
              {certificates.length} {certificates.length === 1 ? 'Certificate' : 'Certificates'} Saved
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'wheel' ? 'grid' : 'wheel')}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white/90 transition hover:bg-white/20"
            >
              {viewMode === 'wheel' ? <Grid className="h-3.5 w-3.5 text-sky-300" /> : <Orbit className="h-3.5 w-3.5 text-pink-300" />}
              {viewMode === 'wheel' ? 'Grid View' : '3D Wheel'}
            </button>

            <button
              type="button"
              onClick={handleExport}
              disabled={certificates.length === 0}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white/85 transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-45"
              title="Export all certificates to a JSON backup file"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white/85 transition hover:bg-white/20"
              title="Import certificates from a JSON backup"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2 border-t border-white/15 pt-3">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-pink-400/80 to-sky-400/80 text-white shadow-[0_0_16px_rgba(255,110,199,0.4)]'
                    : 'bg-white/10 text-white/75 hover:bg-white/20 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* VERTICAL UP-TO-DOWN 3D ROTATING WHEEL */}
      {viewMode === 'wheel' ? (
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6">
          <div
            className="vertical-wheel-stage relative flex h-[430px] w-full items-center justify-center overflow-hidden rounded-[2rem] border border-white/20 bg-gradient-to-b from-pink-500/10 via-white/5 to-sky-400/10 backdrop-blur-md sm:h-[480px]"
            onMouseEnter={() => setIsHoverPaused(true)}
            onMouseLeave={() => setIsHoverPaused(false)}
          >
            {/* Subtle top/bottom fade masks for depth */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 bg-gradient-to-b from-[#16133a]/85 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-[#101e3d]/85 to-transparent" />

            {/* Side direction badge */}
            <div className="pointer-events-none absolute left-4 top-4 z-30 glass-pill flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-pink-100">
              <Orbit className="h-3.5 w-3.5 text-sky-300" />
              <span>Vertical 3D Orbit (Up → Down)</span>
            </div>

            <div
              className="vertical-wheel-rotor relative h-full w-full"
              style={{
                transform: `translateZ(-${radius}px) rotateX(${angle}deg)`,
                transition: isPaused ? 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
              }}
            >
              {wheelItems.map((cert, index) => {
                const itemAngle = index * stepAngle;
                const key = cert.__wheelKey || `${cert.id}-${index}`;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => (cert.isPlaceholder ? openAddModal() : setViewerCert(cert))}
                    className="vertical-wheel-item glass-card-strong gradient-border-sheen group flex h-[148px] w-[290px] -translate-x-1/2 -translate-y-1/2 items-center gap-4 rounded-2xl p-4 text-left transition-shadow hover:shadow-[0_0_32px_rgba(255,110,199,0.45)] sm:h-[164px] sm:w-[390px]"
                    style={{
                      transform: `translate(-50%, -50%) rotateX(${itemAngle}deg) translateZ(${radius}px)`,
                    }}
                  >
                    {cert.imageDataUrl ? (
                      <img
                        src={cert.imageDataUrl}
                        alt={cert.title}
                        className="h-24 w-28 shrink-0 rounded-xl border border-white/30 object-cover sm:h-28 sm:w-32"
                      />
                    ) : (
                      <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-white/25 bg-gradient-to-br from-pink-400/35 to-sky-400/35 text-white sm:h-28 sm:w-28">
                        {cert.isPlaceholder ? (
                          <Plus className="h-8 w-8 text-white/90" />
                        ) : (
                          <Award className="h-8 w-8 text-pink-100" />
                        )}
                        <span className="mt-1 px-1 text-center text-[10px] font-medium text-white/80">
                          {cert.isPlaceholder ? 'Add Photo' : cert.date || 'Cert'}
                        </span>
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-pink-100">
                        {cert.category}
                      </span>
                      <h4 className="mt-1.5 line-clamp-2 font-display text-base font-bold text-white sm:text-lg">
                        {cert.title}
                      </h4>
                      <p className="mt-0.5 truncate text-xs text-sky-100/85">{cert.issuer}</p>
                      <p className="mt-1 text-[11px] font-medium text-white/60">
                        {cert.isPlaceholder ? 'Click to add certificate →' : `${cert.date} • Click to view`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vertical Wheel Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => rotateStep('up')}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <ChevronUp className="h-4 w-4 text-pink-300" />
              Spin Up
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((v) => !v)}
              className="btn-gradient inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white"
            >
              {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {isPaused ? 'Resume Spin' : 'Pause Spin'}
            </button>
            <button
              type="button"
              onClick={() => rotateStep('down')}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <ChevronDown className="h-4 w-4 text-sky-300" />
              Spin Down
            </button>
          </div>
        </div>
      ) : (
        /* Grid View for browsing n certificates cleanly */
        <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCerts.length === 0 ? (
            <button
              type="button"
              onClick={openAddModal}
              className="glass-card col-span-full flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/35 px-6 py-16 text-center transition hover:bg-white/15"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400/40 to-sky-400/40">
                <Plus className="h-7 w-7 text-white" />
              </div>
              <h4 className="mt-4 font-display text-xl font-bold text-white">Add Your First Certificate</h4>
              <p className="mt-1 max-w-md text-sm text-white/75">
                Upload certificate images or links — add as many as you want, saved automatically in your browser.
              </p>
            </button>
          ) : (
            filteredCerts.map((cert) => (
              <div
                key={cert.id}
                className="glass-card gradient-border-sheen flex flex-col overflow-hidden rounded-3xl"
              >
                <button
                  type="button"
                  onClick={() => setViewerCert(cert)}
                  className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-pink-400/25 to-sky-400/25"
                >
                  {cert.imageDataUrl ? (
                    <img
                      src={cert.imageDataUrl}
                      alt={cert.title}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center text-white/85">
                      <Award className="h-10 w-10 text-pink-200" />
                      <span className="mt-2 text-xs font-medium">{cert.category}</span>
                    </div>
                  )}
                </button>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="glass-pill rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase text-pink-100">
                      {cert.category}
                    </span>
                    <span className="text-xs text-sky-100/80">{cert.date}</span>
                  </div>
                  <h4 className="mt-2.5 font-display text-lg font-bold text-white">{cert.title}</h4>
                  <p className="mt-0.5 text-xs text-white/75">{cert.issuer}</p>
                  {cert.description && (
                    <p className="mt-2 line-clamp-2 text-xs text-white/65">{cert.description}</p>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => setViewerCert(cert)}
                      className="text-xs font-semibold text-sky-200 transition hover:text-white"
                    >
                      View Details →
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(cert)}
                        className="rounded-lg p-1.5 text-white/70 transition hover:bg-white/15 hover:text-white"
                        aria-label={`Edit ${cert.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cert.id)}
                        className="rounded-lg p-1.5 text-pink-200/80 transition hover:bg-pink-500/25 hover:text-pink-100"
                        aria-label={`Delete ${cert.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ADD / EDIT CERTIFICATE MODAL */}
      <AnimatePresence>
        {formOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-[#090b1d]/75 p-4 backdrop-blur-md"
            onClick={() => setFormOpen(false)}
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              aria-labelledby="cert-modal-title"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleFormSubmit}
              className="glass-card-strong gradient-border-sheen flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-white/15 px-6 py-4">
                <h3 id="cert-modal-title" className="font-display text-xl font-bold text-white sm:text-2xl">
                  {form.id ? 'Edit Certificate' : 'Add New Certificate'}
                </h3>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-full p-2 text-white/75 transition hover:bg-white/15 hover:text-white"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-3.5 overflow-y-auto px-6 py-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-pink-100">
                    Certificate Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g., Python for Data Science"
                    className="w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm text-white placeholder-white/45 focus:border-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-400/30"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-pink-100">
                      Issuing Organization
                    </label>
                    <input
                      type="text"
                      value={form.issuer}
                      onChange={(e) => setForm((f) => ({ ...f, issuer: e.target.value }))}
                      placeholder="e.g., Coursera / NPTEL"
                      className="w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm text-white placeholder-white/45 focus:border-sky-300 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-pink-100">
                      Date / Year
                    </label>
                    <input
                      type="text"
                      value={form.date}
                      onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                      placeholder="e.g., Dec 2026"
                      className="w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm text-white placeholder-white/45 focus:border-sky-300 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-pink-100">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-2xl border border-white/25 bg-[#1b1c3f] px-4 py-2.5 text-sm text-white focus:border-pink-300 focus:outline-none"
                  >
                    {starterCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-pink-100">
                    Certificate Image (Optional)
                  </label>
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/35 bg-white/5 px-4 py-4 text-center transition hover:bg-white/10">
                    {form.imageDataUrl ? (
                      <img
                        src={form.imageDataUrl}
                        alt="Certificate preview"
                        className="max-h-36 rounded-xl object-contain"
                      />
                    ) : (
                      <>
                        <ImagePlus className="h-6 w-6 text-sky-200" />
                        <span className="mt-1.5 text-xs text-white/80">
                          Click to upload certificate photo (PNG, JPG, WebP)
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageFile(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                  {form.imageDataUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, imageDataUrl: '' }))}
                      className="mt-1.5 text-[11px] text-pink-200 hover:underline"
                    >
                      Remove image
                    </button>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-pink-100">
                    Credential Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={form.credentialUrl}
                    onChange={(e) => setForm((f) => ({ ...f, credentialUrl: e.target.value }))}
                    placeholder="https://..."
                    className="w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm text-white placeholder-white/45 focus:border-sky-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-pink-100">
                    Description / Key Takeaway
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="What did you learn or achieve?"
                    className="w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm text-white placeholder-white/45 focus:border-pink-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-white/15 bg-white/5 px-6 py-3.5">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="glass-pill rounded-full px-5 py-2.5 text-xs font-semibold text-white/85"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-gradient rounded-full px-6 py-2.5 text-xs font-semibold text-white"
                >
                  {form.id ? 'Save Changes' : 'Add to 3D Wheel'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL-SIZE CERTIFICATE VIEWER MODAL */}
      <AnimatePresence>
        {viewerCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[115] flex items-center justify-center bg-[#080a1c]/80 p-4 backdrop-blur-md"
            onClick={() => setViewerCert(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="cert-viewer-title"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card-strong gradient-border-sheen max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="glass-pill rounded-full px-3 py-0.5 text-[11px] font-semibold uppercase text-pink-100">
                    {viewerCert.category}
                  </span>
                  <h3 id="cert-viewer-title" className="mt-2 font-display text-2xl font-bold text-white">
                    {viewerCert.title}
                  </h3>
                  <p className="text-sm text-sky-100/85">
                    {viewerCert.issuer} • {viewerCert.date}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewerCert(null)}
                  className="rounded-full p-2 text-white/75 hover:bg-white/15 hover:text-white"
                  aria-label="Close certificate preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {viewerCert.imageDataUrl && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-white/25 bg-black/25">
                  <img
                    src={viewerCert.imageDataUrl}
                    alt={viewerCert.title}
                    className="max-h-[420px] w-full object-contain"
                  />
                </div>
              )}

              {viewerCert.description && (
                <p className="mt-4 text-sm leading-relaxed text-white/85">{viewerCert.description}</p>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(viewerCert)}
                    className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(viewerCert.id)}
                    className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-pink-200 hover:bg-pink-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>

                {viewerCert.credentialUrl && (
                  <a
                    href={viewerCert.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white"
                  >
                    <span>
                      {viewerCert.credentialUrl.toLowerCase().endsWith('.pdf')
                        ? 'Open Full PDF'
                        : viewerCert.credentialUrl.startsWith('./assets/')
                        ? 'Open Full Image'
                        : 'Verify Link'}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
