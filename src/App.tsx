import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { MARQUEE_ITEMS, Project, STAGE_PANELS } from './data/profile';
import { Loader } from './components/Loader';
import { CursorBubble } from './components/CursorBubble';
import { HeaderChrome } from './components/HeaderChrome';
import { HeroDive, HeroDiveHandle } from './components/HeroDive';
import { RetroComputer3D } from './components/RetroComputer3D';
import { ProjectCarousel } from './components/ProjectCarousel';
import { ProjectModal } from './components/ProjectModal';
import { ProfileDossier } from './components/ProfileDossier';
import { ArrowDownIcon, ArrowRightIcon, PixelFaceIcon } from './components/Icons';
import {
  decodeElement,
  hideScrambleElement,
  showScrambleImmediate,
} from './lib/scramble';

gsap.registerPlugin(ScrollTrigger);

function easeInOutQuart(x: number) {
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

function smoothstep01(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [cursorText, setCursorText] = useState<string | null>(null);
  const [isDraggingCarousel, setIsDraggingCarousel] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isDesktop, setIsDesktop] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth >= 991 : true)
  );

  const heroRef = useRef<HeroDiveHandle>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const diveDoneAtRef = useRef<number>(0);
  const isReturningRef = useRef(false);

  const stageWrapRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const aboutTextRef = useRef<HTMLParagraphElement>(null);
  const sceneWrapRef = useRef<HTMLDivElement>(null);
  const howWrapperRef = useRef<HTMLDivElement>(null);
  const panel1WrapRef = useRef<HTMLDivElement>(null);
  const mobileTrackWrapRef = useRef<HTMLDivElement>(null);
  const mobileTrackInnerRef = useRef<HTMLDivElement>(null);
  const creditsHeadingRef = useRef<HTMLHeadingElement>(null);
  const marqueeBandRef = useRef<HTMLDivElement>(null);
  const marqueeCopyARef = useRef<HTMLDivElement>(null);
  const marqueeCopyBRef = useRef<HTMLDivElement>(null);

  const panelKickerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const panelWordRefs = useRef<(HTMLDivElement | null)[]>([]);
  const panelCopyRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const panelDecodedRef = useRef<boolean[]>([false, false, false, false]);

  const progressRef = useRef<number>(0);

  // Set --vh CSS variable & track layout breakpoint
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const updateViewport = () => {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
      setIsDesktop(window.innerWidth >= 991);
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  // Initialize Lenis smooth scroll linked to GSAP ticker
  useEffect(() => {
    const lenis = new Lenis({ duration: 1 });
    lenisRef.current = lenis;
    lenis.stop();

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause scroll while modal is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (selectedProject) {
      lenis.stop();
    } else if (diveDoneAtRef.current > 0 && !heroRef.current?.isShowingHero()) {
      lenis.start();
    }
  }, [selectedProject]);

  // Pre-hide about statement & panel texts
  useEffect(() => {
    if (aboutTextRef.current) {
      hideScrambleElement(aboutTextRef.current);
    }
  }, []);

  const handleAboutDecode = useCallback((fast: boolean) => {
    if (!aboutTextRef.current) return;
    if (fast) {
      decodeElement(aboutTextRef.current, {
        staggerMs: 12,
        revealDelayMs: 130,
        tickMs: 40,
      });
    } else {
      decodeElement(aboutTextRef.current, { staggerMs: 15, revealDelayMs: 180 });
    }
  }, []);

  const handleDiveStart = useCallback(() => {
    if (aboutTextRef.current) hideScrambleElement(aboutTextRef.current);
    lenisRef.current?.stop();
  }, []);

  const handleDiveComplete = useCallback(() => {
    diveDoneAtRef.current = performance.now();
    isReturningRef.current = false;
    lenisRef.current?.start();
    ScrollTrigger.refresh();
  }, []);

  const handleReturnComplete = useCallback(() => {
    isReturningRef.current = false;
    diveDoneAtRef.current = 0;
  }, []);

  const triggerReturnToHero = useCallback(() => {
    if (isReturningRef.current || diveDoneAtRef.current === 0) return;
    if (performance.now() - diveDoneAtRef.current < 700) return;
    if (selectedProject) return;
    isReturningRef.current = true;
    lenisRef.current?.stop();
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    heroRef.current?.triggerReturn();
  }, [selectedProject]);

  // Scroll up at very top returns to the looping hero
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (
        e.deltaY < -14 &&
        window.scrollY <= 2 &&
        diveDoneAtRef.current > 0 &&
        !heroRef.current?.isShowingHero()
      ) {
        triggerReturnToHero();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Home') &&
        window.scrollY <= 2 &&
        diveDoneAtRef.current > 0 &&
        !heroRef.current?.isShowingHero() &&
        !selectedProject
      ) {
        triggerReturnToHero();
      }
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const dy = (e.touches[0]?.clientY ?? 0) - touchStartY;
      if (
        dy > 42 &&
        window.scrollY <= 2 &&
        diveDoneAtRef.current > 0 &&
        !heroRef.current?.isShowingHero() &&
        !selectedProject
      ) {
        triggerReturnToHero();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [selectedProject, triggerReturnToHero]);

  const decodePanelAt = useCallback((idx: number) => {
    if (panelDecodedRef.current[idx]) return;
    panelDecodedRef.current[idx] = true;
    const kicker = panelKickerRefs.current[idx];
    const word = panelWordRefs.current[idx];
    const copy = panelCopyRefs.current[idx];
    if (kicker) decodeElement(kicker, { staggerMs: 12.5 });
    if (word) decodeElement(word, { staggerMs: 85 });
    if (copy) decodeElement(copy, { staggerMs: 12.5 });
  }, []);

  // Scroll progress tracking for 3D computer + mobile horizontal panel track + desktop ScrollTrigger entry
  useEffect(() => {
    const howEl = howWrapperRef.current;
    if (!howEl) return;

    // Reset panel animations on layout switch
    panelDecodedRef.current = [false, false, false, false];

    let rafId = 0;
    let mobileTrackVal = 0;
    let lastTime = performance.now();

    const ctx = gsap.context(() => {
      if (isDesktop) {
        // Desktop entry timeline: panel 01 slides from right, about blurs away, 3D scene slides from left
        if (panel1WrapRef.current && aboutRef.current && sceneWrapRef.current) {
          gsap.set(panel1WrapRef.current, { xPercent: 110 });
          gsap.set(sceneWrapRef.current, { xPercent: -100 });
          gsap.set(aboutRef.current, { autoAlpha: 1, filter: 'blur(0px)', scale: 1 });

          const entryTl = gsap.timeline({
            scrollTrigger: {
              trigger: howEl,
              start: '0% 100%',
              end: '0% 0%',
              scrub: 0,
            },
          });
          entryTl.to(panel1WrapRef.current, { xPercent: 0, ease: 'power1.out', duration: 1 }, 0);
          entryTl.to(
            aboutRef.current,
            { autoAlpha: 0, filter: 'blur(0.5em)', scale: 0.8, ease: 'none', duration: 0.75 },
            0
          );
          entryTl.to(sceneWrapRef.current, { xPercent: 0, ease: 'power1.out', duration: 1 }, 0);
        }
      } else {
        // Mobile entry timeline: black track rises from bottom, about blurs away, 3D scene slides in
        if (mobileTrackWrapRef.current && aboutRef.current && sceneWrapRef.current) {
          gsap.set(mobileTrackWrapRef.current, { yPercent: 100 });
          gsap.set(sceneWrapRef.current, { xPercent: -100 });
          gsap.set(aboutRef.current, { autoAlpha: 1, filter: 'blur(0px)', scale: 1 });

          const mEntryTl = gsap.timeline({
            scrollTrigger: {
              trigger: howEl,
              start: '0% 100%',
              end: '0% 0%',
              scrub: 0,
            },
          });
          mEntryTl.to(mobileTrackWrapRef.current, { yPercent: 0, ease: 'power1.out', duration: 1 }, 0);
          mEntryTl.to(
            aboutRef.current,
            { autoAlpha: 0, filter: 'blur(0.5em)', scale: 0.8, ease: 'none', duration: 0.75 },
            0
          );
          mEntryTl.to(sceneWrapRef.current, { xPercent: 0, ease: 'power1.out', duration: 1 }, 0);
        }
      }

      // Credits heading scramble once on scroll
      if (creditsHeadingRef.current) {
        hideScrambleElement(creditsHeadingRef.current);
        ScrollTrigger.create({
          trigger: creditsHeadingRef.current,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            if (creditsHeadingRef.current) {
              decodeElement(creditsHeadingRef.current, { staggerMs: 55 });
            }
          },
        });
      }
    });

    const loop = () => {
      const now = performance.now();
      const dt = Math.min(64, Math.max(8, now - lastTime));
      lastTime = now;

      const rect = howEl.getBoundingClientRect();
      const p = -rect.top / Math.max(1, window.innerHeight);
      progressRef.current = p;

      if (isDesktop) {
        if (p >= -0.35) decodePanelAt(0);
        if (p >= 0.65) decodePanelAt(1);
        if (p >= 1.65) decodePanelAt(2);
        if (p >= 2.65) decodePanelAt(3);
      } else {
        const clampedSeg = Math.max(0, Math.min(3, p));
        const seg = Math.floor(clampedSeg);
        const frac = clampedSeg - seg;
        const target = Math.max(0, Math.min(3, seg + smoothstep01((frac - 0.18) / 0.64)));
        const k = 1 - Math.pow(0.88, dt / 16.7);
        mobileTrackVal += (target - mobileTrackVal) * k;

        if (mobileTrackInnerRef.current) {
          mobileTrackInnerRef.current.style.transform = `translate3d(${-mobileTrackVal * 100}%, 0, 0)`;
        }

        const activeIdx = Math.round(mobileTrackVal);
        if (p >= -0.35) decodePanelAt(activeIdx);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    ScrollTrigger.refresh();

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [decodePanelAt, isDesktop]);

  // Direction-flipping marquee with scrubbed horizontal drift
  useEffect(() => {
    const band = marqueeBandRef.current;
    const copyA = marqueeCopyARef.current;
    const copyB = marqueeCopyBRef.current;
    if (!band || !copyA || !copyB) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      const vw = Math.max(320, window.innerWidth);
      const cw = Math.max(600, copyA.offsetWidth);
      const scaleMult = vw <= 540 ? 0.25 : vw <= 1024 ? 0.5 : 1;
      const dur = Math.max(6, (22 * cw) / vw * scaleMult);

      const loopTl = gsap.to([copyA, copyB], {
        xPercent: -100,
        duration: dur,
        ease: 'none',
        repeat: -1,
        paused: true,
      });

      const io = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            loopTl.play();
          } else {
            loopTl.pause();
          }
        },
        { threshold: 0.01 }
      );
      io.observe(band);

      let lastY = window.scrollY;
      const onScroll = () => {
        const y = window.scrollY;
        if (y > lastY + 1) {
          gsap.to(loopTl, { timeScale: 1, duration: 0.25, overwrite: true });
        } else if (y < lastY - 1) {
          gsap.to(loopTl, { timeScale: -1, duration: 0.25, overwrite: true });
        }
        lastY = y;
      };
      window.addEventListener('scroll', onScroll, { passive: true });

      gsap.fromTo(
        band,
        { x: '8vw' },
        {
          x: '-8vw',
          ease: 'none',
          scrollTrigger: {
            trigger: band,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0,
          },
        }
      );

      return () => {
        io.disconnect();
        window.removeEventListener('scroll', onScroll);
      };
    });

    return () => ctx.revert();
  }, []);

  const scrollToTarget = useCallback((target: 'home' | 'offer' | 'projects' | 'dossier') => {
    const lenis = lenisRef.current;
    const ensureStarted = () => {
      if (aboutTextRef.current) showScrambleImmediate(aboutTextRef.current);
      if (heroRef.current?.isShowingHero()) {
        heroRef.current.triggerDive(true);
      }
      lenis?.start();
    };

    if (target === 'home') {
      if (window.scrollY <= 8 && diveDoneAtRef.current > 0) {
        triggerReturnToHero();
      } else if (lenis) {
        lenis.scrollTo(0, {
          duration: 1,
          easing: easeInOutQuart,
          force: true,
          onComplete: () => {
            if (diveDoneAtRef.current > 0) {
              triggerReturnToHero();
            }
          },
        });
      }
      return;
    }

    ensureStarted();

    const doScroll = () => {
      if (target === 'offer' && howWrapperRef.current) {
        const y = howWrapperRef.current.getBoundingClientRect().top + window.scrollY;
        lenis?.scrollTo(y, { duration: 1, easing: easeInOutQuart, force: true });
      } else if (target === 'projects') {
        const el = document.getElementById('projects');
        if (el) lenis?.scrollTo(el, { duration: 1, easing: easeInOutQuart, force: true });
      } else if (target === 'dossier') {
        const el = document.getElementById('dossier');
        if (el) lenis?.scrollTo(el, { duration: 1, easing: easeInOutQuart, force: true });
      }
    };

    window.setTimeout(doScroll, heroRef.current?.isShowingHero() ? 180 : 10);
  }, [triggerReturnToHero]);

  const scrollFromPanel = useCallback((panelIdx: number) => {
    const lenis = lenisRef.current;
    if (!lenis || !howWrapperRef.current) return;
    if (panelIdx >= 3) {
      const credits = document.getElementById('projects');
      if (credits) lenis.scrollTo(credits, { duration: 1, easing: easeInOutQuart, force: true });
      return;
    }
    const base = howWrapperRef.current.getBoundingClientRect().top + window.scrollY;
    const nextY = base + (panelIdx + 1) * window.innerHeight;
    lenis.scrollTo(nextY, { duration: 1, easing: easeInOutQuart, force: true });
  }, []);

  const renderPanelContent = (panelIdx: number, isMobileCard = false) => {
    const panel = STAGE_PANELS[panelIdx];
    const filledCount = panelIdx + 1;
    return (
      <div className="flex h-full flex-col">
        <div
          ref={(el) => {
            panelKickerRefs.current[panelIdx] = el;
          }}
          className="text-[#f2ede6]"
          style={{
            fontSize: isMobileCard ? '11px' : 'clamp(12px, 1.2vw, 17px)',
            letterSpacing: '0.03em',
          }}
        >
          / WHAT I BUILD
        </div>

        {/* Hairline + 4-slash indicator */}
        <div className="relative mt-[18px] flex items-center">
          <div className="h-[1px] flex-1 bg-[rgba(242,237,230,0.2)]" />
          <div className="flex items-center gap-[5px] bg-[#101010] pl-3.5" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, sIdx) => (
              <span
                key={sIdx}
                className="inline-block border-2 border-[#f2ede6]"
                style={{
                  width: 'clamp(14px, 1.45vw, 22px)',
                  height: 'clamp(13px, 1.5vw, 23px)',
                  transform: 'skewX(-28deg)',
                  backgroundColor: sIdx < filledCount ? '#f2ede6' : 'transparent',
                }}
              />
            ))}
          </div>
        </div>

        {/* Right-aligned scroll down */}
        <div
          className="flex justify-end"
          style={{ marginTop: isMobileCard ? 'calc(2.5 * var(--vh))' : 'calc(7.5 * var(--vh))' }}
        >
          <button
            type="button"
            onClick={() => scrollFromPanel(panelIdx)}
            className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 text-[#f2ede6] transition-colors hover:text-[#ff8a3d]"
            style={{ fontSize: 'var(--small)', letterSpacing: '0.05em' }}
          >
            <span>{panelIdx === 3 ? 'VIEW PROJECTS' : 'SCROLL DOWN'}</span>
            <ArrowDownIcon />
          </button>
        </div>

        <div
          className="mt-3 h-[1px] bg-[rgba(242,237,230,0.2)]"
          style={{ marginLeft: isMobileCard ? '0' : '4.3vw' }}
        />

        {/* Two-column panel body */}
        <div
          className="grid flex-1"
          style={{
            gridTemplateColumns: isMobileCard ? '11vw 1fr' : '4.3vw 1fr',
            paddingTop: isMobileCard ? '14px' : '0',
          }}
        >
          <div
            className="pt-2 font-medium tabular-nums text-[#f2ede6]"
            style={{ fontSize: isMobileCard ? '16px' : 'clamp(20px, 2.2vw, 33px)' }}
          >
            {panel.index}
          </div>

          <div className="min-w-0">
            <div
              ref={(el) => {
                panelWordRefs.current[panelIdx] = el;
              }}
              className="whitespace-nowrap font-bold tabular-nums text-[#f2ede6]"
              style={{
                fontSize: isMobileCard ? 'clamp(52px, 16vw, 92px)' : 'clamp(84px, 12.2vw, 190px)',
                lineHeight: 0.86,
                letterSpacing: '-0.07em',
                marginTop: isMobileCard ? 'calc(1.6 * var(--vh))' : 'calc(3.6 * var(--vh))',
              }}
            >
              {panel.word}
            </div>

            <p
              ref={(el) => {
                panelCopyRefs.current[panelIdx] = el;
              }}
              className="max-w-[32em] text-[#f2ede6]"
              style={{
                fontSize: isMobileCard ? '13px' : 'clamp(14px, 1.45vw, 21px)',
                lineHeight: 1.42,
                letterSpacing: '0.02em',
                marginTop: isMobileCard ? 'calc(2.2 * var(--vh))' : 'calc(4.4 * var(--vh))',
              }}
            >
              {panel.copyLines.map((line, i) => (
                <span key={i}>
                  {line}
                  {i < panel.copyLines.length - 1 && <br />}
                </span>
              ))}
            </p>

            <div
              className="mt-5 text-[rgba(242,237,230,0.58)]"
              style={{ fontSize: 'var(--small)', letterSpacing: '0.05em' }}
            >
              {panel.footnote}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-screen bg-[#101010] text-[#f2ede6]">
      {/* Fixed Navigation Chrome & Bottom Connect Pill */}
      <HeaderChrome entered={entered} onNavigate={scrollToTarget} />

      {/* Trailing Custom Cursor Bubble */}
      <CursorBubble text={cursorText} dragging={isDraggingCarousel} />

      {/* Fullscreen Loader */}
      <Loader
        onPageEnter={() => setEntered(true)}
        onComplete={() => {
          // Wait for dive before starting Lenis
        }}
      />

      {/* Section 1: CRT-Dive Hero Overlay */}
      <HeroDive
        ref={heroRef}
        entered={entered}
        onDiveStart={handleDiveStart}
        onDiveComplete={handleDiveComplete}
        onReturnComplete={handleReturnComplete}
        onAboutDecode={handleAboutDecode}
        onCursorTextChange={setCursorText}
      />

      {/* Section 2: Sticky CRT Stage (About Statement + 3D Computer + 4 Panels) */}
      <div ref={stageWrapRef} className="relative">
        {/* Sticky visual stage */}
        <div
          className="sticky top-0 overflow-hidden bg-[#200a02]"
          style={{ height: '100lvh', minHeight: '100vh' }}
        >
          <div className="crt-bg" />
          <div className="crt-flicker" />

          {/* Centered About Statement */}
          <div
            ref={aboutRef}
            className="pointer-events-none absolute inset-0 z-[2] grid place-items-center text-center"
            style={{ padding: '0 var(--pad)' }}
          >
            <p ref={aboutTextRef} className="about-statement">
              <span style={{ color: '#ffb36b' }}>JAGANNATHA</span>{' '}
              <ArrowRightIcon /> TURNS SENSORS, <PixelFaceIcon /> VISION &amp; CODE{' '}
              <ArrowRightIcon /> INTO SYSTEMS PEOPLE USE.
            </p>
          </div>

          {/* 3D Retro Computer Canvas */}
          <div
            ref={sceneWrapRef}
            className="pointer-events-none absolute z-[3] max-lg:top-0 max-lg:left-0 max-lg:h-[50%] max-lg:w-full lg:top-0 lg:left-0 lg:h-full lg:w-[50%]"
          >
            <RetroComputer3D progressRef={progressRef} className="h-full w-full" />
          </div>

          {/* Mobile/Tablet fixed bottom horizontal track */}
          {!isDesktop && (
            <div
              ref={mobileTrackWrapRef}
              className="absolute right-0 bottom-0 left-0 z-[4] overflow-hidden border-t border-[rgba(242,237,230,0.2)] bg-[#101010]"
              style={{ top: '48%' }}
            >
              <div
                ref={mobileTrackInnerRef}
                className="flex h-full w-full will-change-transform"
              >
                {STAGE_PANELS.map((panel, idx) => (
                  <div
                    key={panel.index}
                    className="h-full w-full shrink-0"
                    style={{ padding: '18px var(--pad) 72px' }}
                  >
                    {renderPanelContent(idx, true)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Scrolling trigger track overlapping the sticky stage */}
        <div
          className="pointer-events-none relative z-[5]"
          style={{ marginTop: '-100vh' }}
        >
          {/* About statement viewport spacer */}
          <div style={{ height: '100vh' }} />

          {/* #offer scroll wrapper: 5 viewports */}
          <div ref={howWrapperRef} id="offer" className="relative">
            {isDesktop ? (
              <>
                {/* Panel 01: 200vh tall (100vh entry slide + 100vh sticky hold) */}
                <div style={{ height: '200vh' }}>
                  <div
                    ref={panel1WrapRef}
                    className="pointer-events-auto sticky top-0 flex flex-col border-l border-[rgba(242,237,230,0.08)] bg-[#101010]"
                    style={{
                      height: '100vh',
                      marginLeft: '50%',
                      width: '50%',
                      padding: '76px calc(var(--pad) + 2px) 48px 48px',
                    }}
                  >
                    {renderPanelContent(0)}
                  </div>
                </div>

                {/* Panels 02, 03, 04: 100vh each rising as sticky sheets */}
                {[1, 2, 3].map((idx) => (
                  <div key={idx} style={{ height: '100vh' }}>
                    <div
                      className="pointer-events-auto sticky top-0 flex flex-col border-l border-[rgba(242,237,230,0.08)] bg-[#101010]"
                      style={{
                        height: '100vh',
                        marginLeft: '50%',
                        width: '50%',
                        padding: '76px calc(var(--pad) + 2px) 48px 48px',
                      }}
                    >
                      {renderPanelContent(idx)}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              /* Mobile scroll runway driving the fixed bottom track */
              <div style={{ height: '420vh' }} />
            )}
          </div>
        </div>
      </div>

      {/* Section 3: Shipped Systems (Heading + Direction-Flipping Marquee + 3D Carousel) */}
      <section
        id="projects"
        className="relative overflow-hidden bg-[#101010]"
        style={{
          paddingTop: 'clamp(80px, 10vw, 150px)',
          paddingBottom: 'clamp(80px, 8vw, 130px)',
        }}
      >
        <h2
          ref={creditsHeadingRef}
          className="px-[var(--pad)] text-center font-bold text-[#f2ede6]"
          style={{
            fontSize: 'clamp(36px, 7.6vw, 122px)',
            lineHeight: 0.9,
            letterSpacing: '-0.05em',
          }}
        >
          SHIPPED SYSTEMS
        </h2>

        {/* Direction-flipping Marquee */}
        <div
          className="mt-[clamp(28px,3vw,44px)] overflow-hidden border-y border-[rgba(242,237,230,0.2)]"
          style={{
            marginLeft: 'var(--pad)',
            marginRight: 'var(--pad)',
            height: '46px',
          }}
        >
          <div
            ref={marqueeBandRef}
            className="flex h-full w-max items-center will-change-transform"
          >
            {[marqueeCopyARef, marqueeCopyBRef].map((copyRef, copyIdx) => (
              <div
                key={copyIdx}
                ref={copyRef}
                className="flex shrink-0 items-center"
                aria-hidden={copyIdx === 1}
              >
                {MARQUEE_ITEMS.map((item, idx) => (
                  <span
                    key={`${copyIdx}-${idx}`}
                    className="flex items-center whitespace-nowrap text-[#f2ede6]"
                    style={{
                      fontSize: 'clamp(12px, 1.15vw, 16px)',
                      letterSpacing: '0.16em',
                      padding: '0 2.1vw',
                    }}
                  >
                    <span>{item}</span>
                    <span className="ml-[2.1vw] opacity-60">/</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 3D Perspective Poster Carousel */}
        <div className="mt-[clamp(28px,3vw,44px)]">
          <ProjectCarousel
            onSelectProject={setSelectedProject}
            onCursorTextChange={setCursorText}
            onDraggingChange={setIsDraggingCarousel}
          />
        </div>
      </section>

      {/* Section 4: Profile Dossier, Portrait, Credentials, Skills & Footer */}
      <ProfileDossier />

      {/* Project Case Study Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
