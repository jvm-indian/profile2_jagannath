import { useEffect } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import { Project } from '../data/profile';
import { ArrowRightIcon } from './Icons';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[rgba(10,8,7,0.88)] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        data-lenis-prevent
        className="relative max-h-[88vh] w-full max-w-[820px] overflow-y-auto overscroll-contain rounded-[12px] border border-[rgba(242,237,230,0.22)] bg-[#101010] p-6 text-[#f2ede6] shadow-[0_32px_80px_rgba(0,0,0,0.85)] sm:p-10"
        style={{ textTransform: 'none' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top metadata row & close button */}
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-[rgba(242,237,230,0.16)] pb-5">
          <div>
            <div
              className="uppercase text-[#ff8a3d]"
              style={{ fontSize: 'var(--small)', letterSpacing: '0.06em' }}
            >
              {project.code} · {project.category} · {project.year}
            </div>
            <h2
              id="project-modal-title"
              className="mt-2 font-bold uppercase tracking-[-0.04em] text-[#f2ede6]"
              style={{ fontSize: 'clamp(28px, 4vw, 44px)', lineHeight: 0.98 }}
            >
              {project.title}
            </h2>
            <p className="mt-2 text-sm text-[rgba(242,237,230,0.72)]">
              {project.subtitle} · {project.role}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[rgba(242,237,230,0.2)] text-[#f2ede6] transition-colors hover:border-[#ff8a3d] hover:text-[#ff8a3d]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary */}
        <p className="max-w-[68ch] text-[15px] leading-relaxed text-[rgba(242,237,230,0.86)]">
          {project.description}
        </p>

        {/* Action links */}
        {(project.liveUrl || project.githubUrl) && (
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-[#ff8a3d] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.06em] text-[#101010] transition-opacity hover:opacity-90"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Live App</span>
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[rgba(242,237,230,0.25)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#f2ede6] transition-colors hover:border-[#ff8a3d] hover:text-[#ff8a3d]"
              >
                <Github className="h-3.5 w-3.5" />
                <span>Source Code</span>
              </a>
            )}
          </div>
        )}

        {/* Key Capabilities */}
        <div className="mt-8 border-t border-[rgba(242,237,230,0.16)] pt-6">
          <h3
            className="mb-4 uppercase text-[rgba(242,237,230,0.62)]"
            style={{ fontSize: 'var(--small)', letterSpacing: '0.08em' }}
          >
            Key Highlights
          </h3>
          <ul className="space-y-3 text-sm leading-relaxed text-[rgba(242,237,230,0.86)]">
            {project.highlights.map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-0.5 tabular-nums text-[#ff8a3d]">
                  0{i + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Optional: CivicPulse sector baseline table */}
        {project.sectors && project.sectors.length > 0 && (
          <div className="mt-8 border-t border-[rgba(242,237,230,0.16)] pt-6">
            <h3
              className="mb-4 uppercase text-[rgba(242,237,230,0.62)]"
              style={{ fontSize: 'var(--small)', letterSpacing: '0.08em' }}
            >
              Bengaluru Sector Health Scores
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {project.sectors.map((s) => (
                <div
                  key={s.zone}
                  className="flex items-baseline justify-between border-b border-[rgba(242,237,230,0.14)] pb-2.5 text-sm"
                >
                  <span className="text-[rgba(242,237,230,0.84)]">{s.zone}</span>
                  <span className="shrink-0 tabular-nums text-[#ff8a3d]">
                    Grade {s.grade} · {s.score}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Optional: Multi-Agent Architecture Breakdown (LogistiQ) */}
        {project.agents && project.agents.length > 0 && (
          <div className="mt-8 border-t border-[rgba(242,237,230,0.16)] pt-6">
            <h3
              className="mb-4 uppercase text-[rgba(242,237,230,0.62)]"
              style={{ fontSize: 'var(--small)', letterSpacing: '0.08em' }}
            >
              Specialized AI Agents
            </h3>
            <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {project.agents.map((agent) => (
                <div
                  key={agent.name}
                  className="border-b border-[rgba(242,237,230,0.14)] pb-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-[#ff8a3d]">
                      {agent.name}
                    </span>
                    <span className="text-[11px] text-[rgba(242,237,230,0.5)]">
                      {agent.file}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[rgba(242,237,230,0.8)]">
                    {agent.role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Optional: Pipeline / Architecture notes */}
        {project.architecture && project.architecture.length > 0 && (
          <div className="mt-8 border-t border-[rgba(242,237,230,0.16)] pt-6">
            <h3
              className="mb-4 uppercase text-[rgba(242,237,230,0.62)]"
              style={{ fontSize: 'var(--small)', letterSpacing: '0.08em' }}
            >
              {project.architectureTitle ?? 'Server-Side Cooldown & Deduplication Pipeline'}
            </h3>
            <ul className="space-y-2 text-sm text-[rgba(242,237,230,0.8)]">
              {project.architecture.map((rule, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#ff8a3d]" aria-hidden="true">
                    /
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Optional: Punarnava sub-deployments */}
        {project.subDeployments && project.subDeployments.length > 0 && (
          <div className="mt-8 border-t border-[rgba(242,237,230,0.16)] pt-6">
            <h3
              className="mb-4 uppercase text-[rgba(242,237,230,0.62)]"
              style={{ fontSize: 'var(--small)', letterSpacing: '0.08em' }}
            >
              Integrated Live Subparts
            </h3>
            <div className="divide-y divide-[rgba(242,237,230,0.14)]">
              {project.subDeployments.map((sub) => (
                <a
                  key={sub.label}
                  href={sub.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 py-3 text-sm transition-colors hover:text-[#ff8a3d]"
                >
                  <div>
                    <div className="font-semibold text-[#f2ede6]">{sub.label}</div>
                    <div className="text-xs text-[rgba(242,237,230,0.66)]">{sub.desc}</div>
                  </div>
                  <ArrowRightIcon className="shrink-0 text-[#ff8a3d]" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Tech stack rendered cleanly with separators (zero pills) */}
        <div className="mt-8 border-t border-[rgba(242,237,230,0.16)] pt-5">
          <div
            className="mb-2 uppercase text-[rgba(242,237,230,0.58)]"
            style={{ fontSize: 'var(--small)', letterSpacing: '0.08em' }}
          >
            Stack
          </div>
          <p className="text-xs leading-relaxed text-[rgba(242,237,230,0.78)]">
            {project.techStack.join(' · ')}
          </p>
        </div>
      </div>
    </div>
  );
}
