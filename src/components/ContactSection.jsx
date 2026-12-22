import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { profile } from '../data/portfolioData';
import { emitSparkBurst } from './SparkCanvas';

export default function ContactSection({ notify }) {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleCopyEmail = async (e) => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      emitSparkBurst(e.clientX, e.clientY, 16, 1.2);
      notify('Email copied to clipboard! ✨', 'success');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      notify(profile.email, 'info');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      notify('Please fill in your name, email, and message.', 'info');
      return;
    }
    const mailtoSubject = encodeURIComponent(form.subject.trim() || `Hello from ${form.name.trim()}`);
    const mailtoBody = encodeURIComponent(
      `Hi S A Shalini,\n\n${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`
    );
    emitSparkBurst(window.innerWidth / 2, window.innerHeight * 0.6, 22, 1.5);
    window.location.href = `mailto:${profile.email}?subject=${mailtoSubject}&body=${mailtoBody}`;
    notify('Opening your email draft — thank you for reaching out! ✨', 'spark');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-12">
      {/* Left: Contact Cards */}
      <div className="flex flex-col gap-4 lg:col-span-5">
        <div className="glass-card gradient-border-sheen rounded-3xl p-6">
          <h3 className="font-display text-2xl font-bold text-white">Let&apos;s Connect</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/80">
            Always excited to collaborate on projects, learn from mentors, speak at events, or
            explore product &amp; data science opportunities.
          </p>

          <div className="mt-6 space-y-3">
            {/* Email */}
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/20 bg-white/10 p-3.5">
              <a
                href={`mailto:${profile.email}`}
                className="flex min-w-0 items-center gap-3 text-white transition hover:text-pink-200"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-400/40 to-fuchsia-400/35">
                  <Mail className="h-4 w-4 text-pink-100" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-white/60">Email</p>
                  <p className="truncate text-sm font-semibold">{profile.email}</p>
                </div>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/85 transition hover:text-white"
                aria-label="Copy email address"
                title="Copy email"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>

            {/* LinkedIn */}
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5 text-white transition hover:bg-white/15"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400/45 to-blue-400/35">
                  <Linkedin className="h-4 w-4 text-sky-100" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-white/60">LinkedIn</p>
                  <p className="truncate text-sm font-semibold">Shalini S A</p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-white/60" />
            </a>

            {/* GitHub */}
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5 text-white transition hover:bg-white/15"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-400/45 to-pink-400/35">
                  <Github className="h-4 w-4 text-white" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-white/60">GitHub</p>
                  <p className="truncate text-sm font-semibold">{profile.githubHandle}</p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-white/60" />
            </a>

            {/* Location */}
            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/40 to-pink-400/35">
                <MapPin className="h-4 w-4 text-cyan-100" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/60">Location</p>
                <p className="text-sm font-semibold text-white">{profile.location}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Glass Message Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-card-strong gradient-border-sheen flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-7"
      >
        <div>
          <h3 className="font-display text-2xl font-bold text-white">Send a Message</h3>
          <p className="mt-1 text-sm text-white/75">
            Drop a note below and it will prepare a pre-filled email straight to Shalini.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-pink-100">Your Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Jane Doe"
                className="w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/45 focus:border-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-400/30"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-pink-100">Your Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/45 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-pink-100">Subject</label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              placeholder="Collaboration, speaking opportunity, or hello!"
              className="w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/45 focus:border-pink-300 focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-pink-100">Message *</label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder="Write your message here..."
              className="w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/45 focus:border-sky-300 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end">
          <button
            type="submit"
            className="btn-gradient inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white"
          >
            <Send className="h-4 w-4" />
            Send Message
          </button>
        </div>
      </form>
    </div>
  );
}
