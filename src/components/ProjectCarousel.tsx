import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Github } from 'lucide-react';
import { MEDIA, PROJECTS, Project } from '../data/profile';
import { ArrowRightIcon } from './Icons';

interface ProjectCarouselProps {
  onSelectProject: (project: Project) => void;
  onCursorTextChange: (text: string | null) => void;
  onDraggingChange: (dragging: boolean) => void;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function mapLinearClamped(
  val: number,
  inMin: number,
  inMid: number,
  inMax: number,
  outMin: number,
  outMid: number,
  outMax: number
) {
  if (val <= inMid) {
    const t = clamp((val - inMin) / (inMid - inMin), 0, 1);
    return outMin + (outMid - outMin) * t;
  }
  const t = clamp((val - inMid) / (inMax - inMid), 0, 1);
  return outMid + (outMax - outMid) * t;
}

function PosterMotif({ motif }: { motif: Project['posterBg']['motif'] }) {
  if (motif === 'grid') {
    return (
      <svg viewBox="0 0 480 295" className="pointer-events-none absolute inset-0 h-full w-full opacity-55" aria-hidden="true">
        <defs>
          <pattern id="g-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" fill="none" stroke="#ff8a3d" strokeWidth="0.6" strokeOpacity="0.4" />
          </pattern>
        </defs>
        <rect width="480" height="295" fill="url(#g-grid)" />
        <circle cx="240" cy="148" r="78" fill="none" stroke="#ff8a3d" strokeWidth="1" strokeOpacity="0.65" />
        <circle cx="240" cy="148" r="36" fill="none" stroke="#ffb36b" strokeWidth="1.2" strokeOpacity="0.8" />
        <circle cx="202" cy="128" r="5" fill="#ff8a3d" />
        <circle cx="292" cy="166" r="6" fill="#ffb36b" />
        <circle cx="244" cy="96" r="4" fill="#ff8a3d" />
        <path d="M202 128L244 96L292 166" fill="none" stroke="#ff8a3d" strokeWidth="1" strokeDasharray="4 4" />
      </svg>
    );
  }
  if (motif === 'circuit') {
    return (
      <svg viewBox="0 0 480 295" className="pointer-events-none absolute inset-0 h-full w-full opacity-50" aria-hidden="true">
        <path
          d="M40 220h90l30-40h160l30 40h90M120 75h80l28 45h140M240 20v60M240 215v60"
          fill="none"
          stroke="#ff8a3d"
          strokeWidth="1.1"
          strokeOpacity="0.65"
        />
        <rect x="195" y="105" width="90" height="85" fill="none" stroke="#ffb36b" strokeWidth="1.2" />
        <circle cx="130" cy="220" r="4" fill="#ffb36b" />
        <circle cx="350" cy="220" r="4" fill="#ffb36b" />
        <circle cx="200" cy="75" r="4" fill="#ff8a3d" />
      </svg>
    );
  }
  if (motif === 'eye') {
    return (
      <svg viewBox="0 0 480 295" className="pointer-events-none absolute inset-0 h-full w-full opacity-50" aria-hidden="true">
        <path
          d="M70 148 Q240 28 410 148 Q240 268 70 148 Z"
          fill="none"
          stroke="#ff8a3d"
          strokeWidth="1.4"
          strokeOpacity="0.7"
        />
        <circle cx="240" cy="148" r="46" fill="none" stroke="#ffb36b" strokeWidth="1.2" />
        <circle cx="240" cy="148" r="18" fill="none" stroke="#ff8a3d" strokeWidth="1.2" />
        <line x1="240" y1="68" x2="240" y2="228" stroke="#ff8a3d" strokeWidth="0.6" strokeOpacity="0.5" />
        <line x1="160" y1="148" x2="320" y2="148" stroke="#ff8a3d" strokeWidth="0.6" strokeOpacity="0.5" />
      </svg>
    );
  }
  if (motif === 'routes') {
    return (
      <svg viewBox="0 0 480 295" className="pointer-events-none absolute inset-0 h-full w-full opacity-50" aria-hidden="true">
        <path
          d="M60 225 C140 80, 220 240, 320 110 S410 90, 440 65"
          fill="none"
          stroke="#ff8a3d"
          strokeWidth="1.4"
        />
        <path
          d="M60 110 C150 190, 260 40, 420 210"
          fill="none"
          stroke="#ffb36b"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        {[
          [60, 225],
          [190, 152],
          [320, 110],
          [420, 210],
        ].map(([x, y], i) => (
          <rect key={i} x={x - 5} y={y - 5} width="10" height="10" fill="#ff8a3d" />
        ))}
      </svg>
    );
  }
  if (motif === 'campus') {
    return (
      <svg viewBox="0 0 480 295" className="pointer-events-none absolute inset-0 h-full w-full opacity-45" aria-hidden="true">
        <rect x="64" y="54" width="352" height="186" fill="none" stroke="#ff8a3d" strokeWidth="0.9" strokeOpacity="0.5" />
        <line x1="64" y1="100" x2="416" y2="100" stroke="#ff8a3d" strokeWidth="0.7" strokeOpacity="0.4" />
        <line x1="168" y1="54" x2="168" y2="240" stroke="#ff8a3d" strokeWidth="0.7" strokeOpacity="0.4" />
        <rect x="192" y="122" width="198" height="16" fill="rgba(255,138,61,0.22)" />
        <rect x="192" y="152" width="142" height="12" fill="rgba(242,237,230,0.16)" />
        <rect x="192" y="176" width="174" height="12" fill="rgba(242,237,230,0.12)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 480 295" className="pointer-events-none absolute inset-0 h-full w-full opacity-50" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M0 ${125 + i * 28} Q240 ${85 + i * 32} 480 ${135 + i * 26}`}
          fill="none"
          stroke="#ff8a3d"
          strokeWidth="0.9"
          strokeOpacity={0.25 + i * 0.08}
        />
      ))}
      <circle cx="380" cy="70" r="24" fill="none" stroke="#ffb36b" strokeWidth="1.2" strokeOpacity="0.75" />
    </svg>
  );
}

export function ProjectCarousel({
  onSelectProject,
  onCursorTextChange,
  onDraggingChange,
}: ProjectCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [renderOffset, setRenderOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [vw, setVw] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const targetOffsetRef = useRef(0);
  const currentOffsetRef = useRef(0);
  const dragStartRef = useRef<{
    x: number;
    pointerId: number;
    startOffset: number;
    captured: boolean;
    moved: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);
  const wheelLockRef = useRef<number>(0);
  const queuedStepRef = useRef<number>(0);

  const count = PROJECTS.length;
  const activeProject = PROJECTS[activeIndex];

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const goTo = useCallback(
    (idx: number) => {
      const clamped = clamp(idx, 0, count - 1);
      setActiveIndex(clamped);
      targetOffsetRef.current = clamped;
    },
    [count]
  );

  const openProject = useCallback(
    (project: Project) => {
      onCursorTextChange(null);
      onSelectProject(project);
    },
    [onCursorTextChange, onSelectProject]
  );

  // Smooth damped animation for 3D carousel offset
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(8, now - last));
      last = now;
      const diff = targetOffsetRef.current - currentOffsetRef.current;
      if (Math.abs(diff) > 0.0005) {
        const k = 1 - Math.pow(1 - 0.14, dt / 16.7);
        currentOffsetRef.current += diff * k;
        setRenderOffset(currentOffsetRef.current);
      } else if (currentOffsetRef.current !== targetOffsetRef.current) {
        currentOffsetRef.current = targetOffsetRef.current;
        setRenderOffset(targetOffsetRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Wheel stepping over carousel (max 1 step per 0.5s, with 1 queued gesture)
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const triggerStep = (dir: number) => {
      const now = performance.now();
      if (now < wheelLockRef.current) {
        queuedStepRef.current = dir;
        return false;
      }
      const next = activeIndex + dir;
      if (next < 0 || next >= count) {
        return false;
      }
      wheelLockRef.current = now + 500;
      goTo(next);
      window.setTimeout(() => {
        if (queuedStepRef.current !== 0) {
          const q = queuedStepRef.current;
          queuedStepRef.current = 0;
          const qNext = clamp(next + q, 0, count - 1);
          if (qNext !== next) {
            wheelLockRef.current = performance.now() + 500;
            goTo(qNext);
          }
        }
      }, 500);
      return true;
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 10 && Math.abs(e.deltaX) < 10) return;
      const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const dir = dominant > 0 ? 1 : -1;
      const next = activeIndex + dir;
      if (next < 0 || next >= count) return;
      e.preventDefault();
      triggerStep(dir);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [activeIndex, count, goTo]);

  // Only capture pointer AFTER the user drags past 8px so card clicks ALWAYS fire!
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('a, button[data-direct-action="1"]')) return;
    dragStartRef.current = {
      x: e.clientX,
      pointerId: e.pointerId,
      startOffset: targetOffsetRef.current,
      captured: false,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 8) {
      drag.moved = true;
      setIsDragging(true);
      onDraggingChange(true);
      if (!drag.captured && trackRef.current) {
        try {
          trackRef.current.setPointerCapture(drag.pointerId);
          drag.captured = true;
        } catch {
          // ignore if capture unsupported
        }
      }
    }
    if (!drag.moved) return;
    const safeVw = Math.max(320, vw);
    const cardSpan = safeVw * (safeVw <= 560 ? 0.74 : safeVw <= 990 ? 0.7 : 0.455);
    const next = clamp(drag.startOffset - dx / cardSpan, -0.35, count - 0.65);
    targetOffsetRef.current = next;
  };

  const handlePointerUp = () => {
    const drag = dragStartRef.current;
    if (!drag) return;
    dragStartRef.current = null;
    if (drag.captured && trackRef.current) {
      try {
        trackRef.current.releasePointerCapture(drag.pointerId);
      } catch {
        // ignore
      }
    }
    if (drag.moved) {
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);
      setIsDragging(false);
      onDraggingChange(false);
      const snapped = clamp(Math.round(targetOffsetRef.current), 0, count - 1);
      goTo(snapped);
    }
  };

  const cardWidthVw = vw <= 560 ? 78 : vw <= 990 ? 66 : 42.7;
  const gapVw = vw <= 560 ? 3 : 2.8;
  const stepPx = (vw * (cardWidthVw + gapVw)) / 100;

  return (
    <div className="w-full select-none">
      {/* 3D Carousel viewport (posters only; action bar sits cleanly below in 2D) */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => onCursorTextChange('Drag')}
        onMouseLeave={() => onCursorTextChange(null)}
        className={`relative w-full overflow-x-clip py-6 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          height: 'clamp(260px, 31vw, 460px)',
        }}
        role="region"
        aria-label="Shipped projects carousel"
      >
        <div className="relative h-full w-full">
          {PROJECTS.map((project, idx) => {
            const relIdx = idx - renderOffset;
            const offsetPx = relIdx * stepPx;
            const scale = mapLinearClamped(offsetPx, -vw, 0, vw, 0.5, 1, 0.5);
            const rotY = mapLinearClamped(offsetPx, -vw, 0, vw, -45, 0, 45);
            const isSelected = idx === activeIndex;
            const absDist = Math.abs(relIdx);

            return (
              <div
                key={project.id}
                className="absolute top-1/2 left-1/2"
                style={{
                  width: `${cardWidthVw}vw`,
                  maxWidth: '640px',
                  transform: `translate(-50%, -50%) translate3d(${offsetPx}px, 0, 0) perspective(${vw}px) scale(${scale}) rotateY(${rotY}deg)`,
                  zIndex: Math.round(100 - absDist * 10),
                  opacity: absDist > 2.2 ? 0 : 1,
                  pointerEvents: absDist > 2 ? 'none' : 'auto',
                  willChange: 'transform',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (suppressNextClickRef.current) return;
                    if (isSelected) {
                      openProject(project);
                    } else {
                      goTo(idx);
                    }
                  }}
                  aria-label={`${project.title}: ${isSelected ? 'Open case study' : 'Focus project'}`}
                  className="group relative flex aspect-[960/590] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[12px] border border-[rgba(255,138,61,0.42)] p-5 text-left shadow-[0_30px_60px_-30px_rgba(0,0,0,0.85)] transition-colors hover:border-[#ff8a3d] sm:p-8"
                  style={{
                    backgroundColor: project.posterBg.base,
                  }}
                >
                  {/* Subtle cropped pixel-art sheet ambience behind poster */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-screen"
                    style={{
                      backgroundImage: `url("${MEDIA.posterSheet}")`,
                      backgroundSize: '213.333% auto',
                      backgroundPosition: project.posterBg.sheetPos,
                      filter: 'grayscale(35%) contrast(1.1)',
                    }}
                  />
                  {/* Directional ember glow */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `radial-gradient(circle at 80% 25%, ${project.posterBg.glow}, transparent 60%), linear-gradient(180deg, rgba(16,16,16,0.22) 0%, rgba(16,16,16,0.88) 100%)`,
                    }}
                  />
                  {/* Inline engineering SVG motif */}
                  <PosterMotif motif={project.posterBg.motif} />

                  {/* Top Row: Code + Year */}
                  <div
                    className="relative z-10 flex w-full items-center justify-between text-[rgba(242,237,230,0.78)]"
                    style={{ fontSize: 'var(--small)', letterSpacing: '0.06em' }}
                  >
                    <span>
                      {project.code} · {project.category}
                    </span>
                    <span className="tabular-nums">{project.year}</span>
                  </div>

                  {/* Title Block */}
                  <div className="relative z-10">
                    <div
                      className="mb-1.5 text-[#ff8a3d]"
                      style={{ fontSize: 'var(--small)', letterSpacing: '0.06em' }}
                    >
                      {project.headlineMetric}
                    </div>
                    <h3
                      className="font-bold leading-[0.95] tracking-[-0.045em] text-[#f2ede6]"
                      style={{ fontSize: 'clamp(22px, 3vw, 46px)' }}
                    >
                      {project.title}
                    </h3>
                    <p
                      className="mt-2 max-w-[38ch] text-[rgba(242,237,230,0.78)]"
                      style={{
                        fontSize: 'clamp(11px, 0.92vw, 14px)',
                        lineHeight: 1.4,
                        textTransform: 'none',
                      }}
                    >
                      {project.subtitle}
                    </p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Crisp 2D Action Bar directly below carousel (always clickable, never clipped) */}
      <div
        className="mx-auto mt-3 flex max-w-[780px] flex-wrap items-center justify-between gap-4 px-[var(--pad)]"
        onMouseEnter={() => onCursorTextChange(null)}
      >
        <div
          className="text-[rgba(242,237,230,0.76)]"
          style={{ fontSize: 'var(--small)', letterSpacing: '0.06em' }}
        >
          <span className="font-semibold text-[#f2ede6]">{activeProject.title}</span>
          <span className="mx-2 opacity-40">·</span>
          <span>{activeProject.role}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeProject.liveUrl && (
            <a
              href={activeProject.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-direct-action="1"
              className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(242,237,230,0.28)] px-4 py-2 text-xs font-semibold tracking-[0.05em] text-[#f2ede6] transition-colors hover:border-[#ff8a3d] hover:text-[#ff8a3d]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>LIVE APP</span>
            </a>
          )}
          {activeProject.githubUrl && (
            <a
              href={activeProject.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-direct-action="1"
              className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(242,237,230,0.28)] px-3.5 py-2 text-xs font-semibold tracking-[0.05em] text-[#f2ede6] transition-colors hover:border-[#ff8a3d] hover:text-[#ff8a3d]"
            >
              <Github className="h-3.5 w-3.5" />
              <span>CODE</span>
            </a>
          )}
          <button
            type="button"
            data-direct-action="1"
            onClick={() => openProject(activeProject)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#ff8a3d] px-4 py-2 text-xs font-bold tracking-[0.05em] text-[#101010] transition-opacity hover:opacity-90"
          >
            <span>VIEW CASE STUDY</span>
            <ArrowRightIcon />
          </button>
        </div>
      </div>

      {/* Selector tabs */}
      <div
        className="mx-auto mt-6 flex max-w-[1160px] flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-[rgba(242,237,230,0.16)] px-[var(--pad)] pt-5"
        role="tablist"
        aria-label="Select project"
        onMouseEnter={() => onCursorTextChange(null)}
      >
        {PROJECTS.map((p, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => goTo(idx)}
              className={`cursor-pointer whitespace-nowrap pb-1 text-left transition-colors ${
                active
                  ? 'border-b border-[#ff8a3d] text-[#ff8a3d]'
                  : 'border-b border-transparent text-[rgba(242,237,230,0.58)] hover:text-[#f2ede6]'
              }`}
              style={{ fontSize: 'var(--small)', letterSpacing: '0.05em' }}
            >
              <span className="mr-1.5 tabular-nums opacity-65">0{idx + 1}</span>
              {p.title}
            </button>
          );
        })}
      </div>
    </div>
  );
}
