import React from 'react';
import { Award, ExternalLink, GraduationCap, Mail, MapPin, Printer, Sparkles } from 'lucide-react';
import { education, profile, projects, skills } from '../data/portfolioData';

export default function ResumeSection({ certificates }) {
  const coreSkills = skills.filter((s) => s.category === 'Core & Soft Skills');
  const techSkills = skills.filter((s) => s.category === 'Technical Skills');

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Action Header */}
      <div className="no-print glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5">
        <div>
          <h3 className="font-display text-lg font-bold text-white">
            Live Resume / CV Preview
          </h3>
          <p className="text-xs text-white/75">
            Automatically synced with your profile, education, skills, projects &amp; added certificates.
          </p>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="btn-gradient inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white"
        >
          <Printer className="h-4 w-4" />
          Print / Save as PDF
        </button>
      </div>

      {/* Printable Resume Sheet */}
      <article
        id="printable-resume"
        className="glass-card-strong gradient-border-sheen rounded-[2rem] p-6 sm:p-10"
      >
        {/* Top Banner */}
        <header className="flex flex-col justify-between gap-4 border-b border-white/20 pb-6 sm:flex-row sm:items-end">
          <div>
            <h3 className="print-dark font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {profile.fullName}
            </h3>
            <p className="print-accent mt-1 text-sm font-semibold text-pink-200">
              {profile.headline}
            </p>
            <p className="print-muted mt-0.5 text-xs text-sky-100/85">
              First-Year Undergraduate • Public Speaker
            </p>
          </div>

          <div className="print-muted flex flex-col gap-1.5 text-xs text-white/85 sm:items-end">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-pink-300" />
              {profile.location}
            </span>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 text-sky-300" />
              {profile.email}
            </a>
            <div className="flex items-center gap-3">
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sky-200 hover:underline"
              >
                LinkedIn <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-pink-200 hover:underline"
              >
                GitHub <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </header>

        {/* Two-column Body */}
        <div className="mt-7 grid gap-8 md:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-6 md:col-span-5">
            <section>
              <h4 className="print-accent mb-2.5 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-pink-200">
                <Sparkles className="h-4 w-4" /> Career Objective
              </h4>
              <p className="print-muted text-xs leading-relaxed text-white/85">
                {profile.objective}
              </p>
            </section>

            <section>
              <h4 className="print-accent mb-2.5 font-display text-sm font-bold uppercase tracking-wider text-sky-200">
                Technical Skills
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {techSkills.map((s) => (
                  <span
                    key={s.id}
                    className="print-badge rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </section>

            <section>
              <h4 className="print-accent mb-2.5 font-display text-sm font-bold uppercase tracking-wider text-pink-200">
                Core &amp; Soft Skills
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {coreSkills.map((s) => (
                  <span
                    key={s.id}
                    className="print-badge rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </section>

            <section>
              <h4 className="print-accent mb-2.5 font-display text-sm font-bold uppercase tracking-wider text-sky-200">
                Areas of Interest
              </h4>
              <ul className="print-muted space-y-1 text-xs text-white/85">
                {profile.interests.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </section>
          </div>

          {/* Right Column */}
          <div className="space-y-6 md:col-span-7">
            <section>
              <h4 className="print-accent mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-pink-200">
                <GraduationCap className="h-4 w-4" /> Education
              </h4>
              <div className="space-y-3">
                {education.map((edu) => (
                  <div
                    key={edu.id}
                    className="print-card rounded-2xl border border-white/20 bg-white/10 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h5 className="print-dark font-display text-sm font-bold text-white">
                        {edu.level}
                      </h5>
                      <span className="print-badge rounded-full bg-pink-400/25 px-2.5 py-0.5 text-[11px] font-bold text-pink-100">
                        {edu.score}
                      </span>
                    </div>
                    <p className="print-muted mt-0.5 text-xs text-white/80">{edu.institution}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h4 className="print-accent mb-3 font-display text-sm font-bold uppercase tracking-wider text-sky-200">
                Projects
              </h4>
              <div className="space-y-3">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="print-card rounded-2xl border border-white/20 bg-white/10 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h5 className="print-dark font-display text-sm font-bold text-white">
                        {proj.title}
                      </h5>
                      <span className="print-muted text-[11px] text-sky-200">{proj.category}</span>
                    </div>
                    <p className="print-muted mt-1 text-xs text-white/80">{proj.shortSummary}</p>
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="print-accent mt-1 inline-flex items-center gap-1 text-[11px] text-pink-200 hover:underline"
                    >
                      {proj.githubUrl.replace('https://', '')}
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h4 className="print-accent mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-pink-200">
                <Award className="h-4 w-4" /> Certifications ({certificates.length})
              </h4>
              {certificates.length === 0 ? (
                <p className="print-muted text-xs text-white/70">
                  Certificates added in the Certifications section above automatically appear here.
                </p>
              ) : (
                <ul className="space-y-2">
                  {certificates.map((cert) => (
                    <li
                      key={cert.id}
                      className="print-card flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs"
                    >
                      <span className="print-dark font-semibold text-white">{cert.title}</span>
                      <span className="print-muted text-sky-100/80">
                        {cert.issuer} • {cert.date}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </article>
    </div>
  );
}
