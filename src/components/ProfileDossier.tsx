import { FileText, Github, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import {
  ACHIEVEMENTS,
  EDUCATION,
  LEADERSHIP,
  MEDIA,
  PROFILE,
  SKILL_GROUPS,
} from '../data/profile';
import { ArrowRightIcon } from './Icons';

export function ProfileDossier() {
  return (
    <section
      id="dossier"
      className="border-t border-[rgba(242,237,230,0.18)] bg-[#101010] pt-24 pb-32 text-[#f2ede6]"
      style={{ paddingLeft: 'var(--pad)', paddingRight: 'var(--pad)' }}
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Section kicker */}
        <div
          className="mb-4 text-[#ff8a3d]"
          style={{ fontSize: 'var(--small)', letterSpacing: '0.08em' }}
        >
          / PROFILE &amp; CREDENTIALS
        </div>

        {/* Profile Split: Real Portrait + Bio & Actions */}
        <div className="grid items-stretch gap-10 border-b border-[rgba(242,237,230,0.16)] pb-16 lg:grid-cols-[360px_1fr] lg:gap-16">
          <div className="relative overflow-hidden rounded-[12px] border border-[rgba(242,237,230,0.2)] bg-[#181615]">
            <img
              src={MEDIA.portrait}
              alt="Portrait of Jagannatha V Murthy"
              referrerPolicy="no-referrer"
              className="aspect-[4/5] w-full object-cover object-top lg:h-full lg:aspect-auto"
              style={{ filter: 'contrast(1.04) saturate(0.9)' }}
            />
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <h2
                className="font-bold leading-[0.95] tracking-[-0.045em] text-[#f2ede6]"
                style={{ fontSize: 'clamp(34px, 4.8vw, 68px)' }}
              >
                Jagannatha
                <br />V Murthy
              </h2>

              <p
                className="mt-6 max-w-[62ch] text-[15px] leading-relaxed text-[rgba(242,237,230,0.82)]"
                style={{ textTransform: 'none' }}
              >
                {PROFILE.summary}
              </p>

              {/* Contact ledger */}
              <div
                className="mt-8 grid gap-y-3 border-t border-[rgba(242,237,230,0.14)] pt-6 text-sm text-[rgba(242,237,230,0.78)] sm:grid-cols-2"
                style={{ textTransform: 'none' }}
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#ff8a3d]" />
                  <span>{PROFILE.location}</span>
                </div>
                <a
                  href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2.5 tabular-nums transition-colors hover:text-[#ff8a3d]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#ff8a3d]" />
                  <span>{PROFILE.phone}</span>
                </a>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-[#ff8a3d]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#ff8a3d]" />
                  <span className="truncate">{PROFILE.email}</span>
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-[#ff8a3d]"
                >
                  <Github className="h-4 w-4 shrink-0 text-[#ff8a3d]" />
                  <span>github.com/jvm-indian</span>
                </a>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href={MEDIA.resumePdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-[#ff8a3d] px-6 py-3 text-xs font-bold tracking-[0.06em] text-[#101010] transition-opacity hover:opacity-90"
              >
                <FileText className="h-4 w-4" />
                <span>VIEW RESUME PDF</span>
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[rgba(242,237,230,0.22)] px-5 py-3 text-xs font-semibold tracking-[0.06em] text-[#f2ede6] transition-colors hover:border-[#ff8a3d] hover:text-[#ff8a3d]"
              >
                <Linkedin className="h-4 w-4" />
                <span>LINKEDIN</span>
              </a>
              <a
                href={PROFILE.legacyPortfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2 py-3 text-xs tracking-[0.06em] text-[rgba(242,237,230,0.72)] transition-colors hover:text-[#ff8a3d]"
              >
                <span>ARCHIVE SITE</span>
                <ArrowRightIcon />
              </a>
            </div>
          </div>
        </div>

        {/* Two-column ledger: Achievements & Education */}
        <div className="grid gap-14 border-b border-[rgba(242,237,230,0.16)] py-16 lg:grid-cols-2 lg:gap-16">
          <div>
            <h3
              className="mb-6 font-bold tracking-[-0.02em] text-[#f2ede6]"
              style={{ fontSize: 'clamp(22px, 2.2vw, 30px)' }}
            >
              Achievements
            </h3>
            <div className="divide-y divide-[rgba(242,237,230,0.14)]" style={{ textTransform: 'none' }}>
              {ACHIEVEMENTS.map((ach) => (
                <div key={ach.title} className="flex items-start justify-between gap-4 py-4">
                  <div>
                    <div className="text-[15px] font-medium text-[#f2ede6]">{ach.title}</div>
                    <div className="mt-1 text-xs text-[rgba(242,237,230,0.68)]">{ach.detail}</div>
                  </div>
                  <span className="shrink-0 tabular-nums text-xs text-[#ff8a3d]">{ach.year}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3
              className="mb-6 font-bold tracking-[-0.02em] text-[#f2ede6]"
              style={{ fontSize: 'clamp(22px, 2.2vw, 30px)' }}
            >
              Education
            </h3>
            <div className="divide-y divide-[rgba(242,237,230,0.14)]" style={{ textTransform: 'none' }}>
              {EDUCATION.map((edu) => (
                <div key={edu.institution} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-[15px] font-medium text-[#f2ede6]">{edu.institution}</div>
                    <span className="tabular-nums text-xs text-[#ff8a3d]">{edu.score}</span>
                  </div>
                  <div className="mt-1 text-sm text-[rgba(242,237,230,0.74)]">
                    {edu.credential} · <span className="tabular-nums">{edu.period}</span>
                  </div>
                  {edu.extra && (
                    <div className="mt-1.5 text-xs text-[rgba(242,237,230,0.58)]">{edu.extra}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Technical Skills: clean 4-column unboxed grid */}
        <div className="border-b border-[rgba(242,237,230,0.16)] py-16">
          <h3
            className="mb-8 font-bold tracking-[-0.02em] text-[#f2ede6]"
            style={{ fontSize: 'clamp(22px, 2.2vw, 30px)' }}
          >
            Technical Stack
          </h3>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4" style={{ textTransform: 'none' }}>
            {SKILL_GROUPS.map((group) => (
              <div key={group.category}>
                <div
                  className="mb-3 uppercase text-[#ff8a3d]"
                  style={{ fontSize: 'var(--small)', letterSpacing: '0.07em' }}
                >
                  {group.category}
                </div>
                <p className="text-sm leading-relaxed text-[rgba(242,237,230,0.82)]">
                  {group.items.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Leadership & Certifications */}
        <div className="py-16">
          <h3
            className="mb-6 font-bold tracking-[-0.02em] text-[#f2ede6]"
            style={{ fontSize: 'clamp(22px, 2.2vw, 30px)' }}
          >
            Leadership &amp; Certifications
          </h3>
          <ul className="space-y-3 text-sm leading-relaxed text-[rgba(242,237,230,0.82)]" style={{ textTransform: 'none' }}>
            {LEADERSHIP.map((line, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="tabular-nums text-[#ff8a3d]">0{i + 1}</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Quiet Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(242,237,230,0.16)] pt-8 text-xs text-[rgba(242,237,230,0.58)]">
          <span>© 2026 {PROFILE.fullName} · {PROFILE.location}</span>
          <div className="flex items-center gap-6">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#ff8a3d]"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#ff8a3d]"
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="transition-colors hover:text-[#ff8a3d]"
            >
              Email
            </a>
            <a
              href={MEDIA.resumePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#ff8a3d]"
            >
              Resume
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
