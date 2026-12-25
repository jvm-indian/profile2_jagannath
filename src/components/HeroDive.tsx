import { useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import gsap from 'gsap';
import { MEDIA } from '../data/profile';
import { ArrowRightIcon } from './Icons';
import { decodeElement, hideScrambleElement, hoverScrambleElement } from '../lib/scramble';

export interface HeroDiveHandle {
  triggerDive: (fast?: boolean) => void;
  triggerReturn: () => void;
  isShowingHero: () => boolean;
}

interface HeroDiveProps {
  entered: boolean;
  onDiveStart: () => void;
  onDiveComplete: () => void;
  onReturnComplete: () => void;
  onAboutDecode: (fast: boolean) => void;
  onCursorTextChange: (text: string | null) => void;
}

const BOOT_LINES = [
  '> booting portfolio...',
  '> loading projects...',
  '> ready.',
];

type HeroState = 'idle' | 'diving' | 'gone' | 'returning';

export const HeroDive = forwardRef<HeroDiveHandle, HeroDiveProps>(function HeroDive(
  {
    entered,
    onDiveStart,
    onDiveComplete,
    onReturnComplete,
    onAboutDecode,
    onCursorTextChange,
  },
  ref
) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const loopWrapRef = useRef<HTMLDivElement>(null);
  const loopVideoRef = useRef<HTMLVideoElement>(null);
  const diveWrapRef = useRef<HTMLDivElement>(null);
  const diveVideoRef = useRef<HTMLVideoElement>(null);
  const returnVideoRef = useRef<HTMLVideoElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const bootWrapRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const cornerRef = useRef<HTMLParagraphElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const skipTextRef = useRef<HTMLSpanElement>(null);
  const hairlineRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef<HeroState>('idle');
  const [overlayRemoved, setOverlayRemoved] = useState(false);
  const [clickEnabled, setClickEnabled] = useState(true);
  const [bootDisplay, setBootDisplay] = useState<string>('');
  const [bootBoxStyle, setBootBoxStyle] = useState<{ left: number; top: number; fontSize: number }>({
    left: 0,
    top: 0,
    fontSize: 12,
  });

  const bootGenRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const fastForwardedRef = useRef(false);

  const clearScheduled = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  const computeBootBox = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s = Math.max(vw / 1920, vh / 1080);
    const ox = (vw - 1920 * s) / 2;
    const oy = (vh - 1080 * s) / 2;
    setBootBoxStyle({
      left: ox + (790 + 30) * s,
      top: oy + (368 + 40) * s,
      fontSize: Math.max(7, 19 * s),
    });
  }, []);

  const startBootTyping = useCallback(() => {
    const gen = ++bootGenRef.current;
    setBootDisplay('');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setBootDisplay(BOOT_LINES.join('\n'));
      return;
    }

    let lineIdx = 0;
    let charIdx = 0;
    let accumulated = '';

    const typeNext = () => {
      if (bootGenRef.current !== gen) return;
      if (lineIdx >= BOOT_LINES.length) return;
      const line = BOOT_LINES[lineIdx];
      if (charIdx < line.length) {
        accumulated += line[charIdx];
        setBootDisplay(accumulated);
        charIdx++;
        schedule(typeNext, 34);
      } else {
        lineIdx++;
        charIdx = 0;
        if (lineIdx < BOOT_LINES.length) {
          accumulated += '\n';
          schedule(typeNext, 260);
        }
      }
    };

    typeNext();
  }, []);

  useEffect(() => {
    computeBootBox();
    window.addEventListener('resize', computeBootBox);
    return () => window.removeEventListener('resize', computeBootBox);
  }, [computeBootBox]);

  // Initially hide scramble elements until loader hands over
  useEffect(() => {
    if (!entered) {
      [line1Ref, line2Ref, cornerRef, skipTextRef].forEach((r) => {
        if (r.current) hideScrambleElement(r.current);
      });
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    schedule(() => {
      if (line1Ref.current) decodeElement(line1Ref.current, { staggerMs: 65 });
      if (line2Ref.current) decodeElement(line2Ref.current, { staggerMs: 65 });
      if (cornerRef.current) decodeElement(cornerRef.current, { staggerMs: 12.5 });
      if (skipTextRef.current) decodeElement(skipTextRef.current, { staggerMs: 30 });
    }, 500);

    schedule(() => {
      startBootTyping();
    }, 1200);

    // Auto-dive after 4.3s if still idle (wait slightly longer if user is reading, or exact spec 4.3s after page enter)
    if (!reduced) {
      schedule(() => {
        if (stateRef.current === 'idle') {
          startDive(false);
        }
      }, 4800);
    }

    return () => clearScheduled();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered]);

  const finishOverlay = useCallback(
    (fadeDur: number, revealAboutFast: boolean, immediateScrollDelay: number) => {
      if (stateRef.current === 'gone') return;
      onAboutDecode(revealAboutFast);
      if (overlayRef.current) {
        gsap.to(overlayRef.current, {
          autoAlpha: 0,
          duration: fadeDur,
          ease: fadeDur > 1 ? 'none' : 'power2.inOut',
          onComplete: () => {
            stateRef.current = 'gone';
            setOverlayRemoved(true);
            onCursorTextChange(null);
            loopVideoRef.current?.pause();
            diveVideoRef.current?.pause();
          },
        });
      }
      schedule(() => {
        stateRef.current = 'gone';
        onDiveComplete();
      }, immediateScrollDelay);
    },
    [onAboutDecode, onCursorTextChange, onDiveComplete]
  );

  const startDive = useCallback(
    (skip = false) => {
      if (stateRef.current === 'diving' || stateRef.current === 'gone') return;
      clearScheduled();
      stateRef.current = 'diving';
      fastForwardedRef.current = false;
      setClickEnabled(false);
      onCursorTextChange(null);
      onDiveStart();

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (skip || reduced) {
        if (loopWrapRef.current) {
          gsap.to(loopWrapRef.current, { autoAlpha: 0, duration: 0.9, ease: 'power4.inOut' });
        }
        if (line1Ref.current) gsap.to(line1Ref.current, { autoAlpha: 0, duration: 0.9, ease: 'power4.inOut' });
        if (line2Ref.current) gsap.to(line2Ref.current, { autoAlpha: 0, duration: 0.9, ease: 'power4.inOut' });
        if (cornerRef.current) gsap.to(cornerRef.current, { autoAlpha: 0, duration: 0.8, ease: 'power4.inOut' });
        if (skipBtnRef.current) gsap.to(skipBtnRef.current, { autoAlpha: 0, duration: 0.8, ease: 'power4.inOut' });
        if (hairlineRef.current) gsap.to(hairlineRef.current, { autoAlpha: 0, duration: 0.8, ease: 'power4.inOut' });
        onAboutDecode(true);
        if (overlayRef.current) {
          gsap.to(overlayRef.current, {
            autoAlpha: 0,
            duration: 1.0,
            ease: 'power4.inOut',
            onComplete: () => {
              stateRef.current = 'gone';
              setOverlayRemoved(true);
              loopVideoRef.current?.pause();
              onDiveComplete();
            },
          });
        }
        return;
      }

      const dv = diveVideoRef.current;
      const rv = returnVideoRef.current;
      if (rv) {
        rv.pause();
        rv.style.opacity = '0';
      }
      if (dv) {
        dv.style.opacity = '1';
        try {
          dv.currentTime = 0;
          void dv.play().catch(() => {
            // If playback blocked, jump smoothly to CRT stage
            finishOverlay(0.8, true, 400);
          });
        } catch {
          finishOverlay(0.8, true, 400);
        }
      }

      if (shadeRef.current) gsap.set(shadeRef.current, { opacity: 1 });
      if (diveWrapRef.current) {
        gsap.to(diveWrapRef.current, {
          opacity: 1,
          duration: 0.45,
          ease: 'sine.inOut',
          onComplete: () => {
            schedule(() => {
              if (loopWrapRef.current && stateRef.current === 'diving') {
                loopWrapRef.current.style.opacity = '0';
                loopVideoRef.current?.pause();
              }
            }, 600);
          },
        });
      }

      if (shadeRef.current) {
        gsap.to(shadeRef.current, {
          opacity: 0,
          duration: 1.8,
          delay: 0.35,
          ease: 'sine.inOut',
        });
      }

      if (bootWrapRef.current) {
        gsap.to(bootWrapRef.current, { opacity: 0, duration: 0.35, ease: 'power2.out' });
      }
      if (line1Ref.current) {
        gsap.to(line1Ref.current, { xPercent: -100, duration: 1.5, ease: 'power4.in' });
      }
      if (line2Ref.current) {
        gsap.to(line2Ref.current, { xPercent: 100, duration: 1.5, ease: 'power4.in' });
      }
      [cornerRef.current, skipBtnRef.current, hairlineRef.current].forEach((el) => {
        if (el) gsap.to(el, { autoAlpha: 0, duration: 1.5, ease: 'power4.in' });
      });

      const dur = dv && Number.isFinite(dv.duration) && dv.duration > 2 ? dv.duration : 6.16;
      const revealAt = Math.max(2.2, dur - 1.0) * 1000;
      schedule(() => {
        if (stateRef.current !== 'diving' || fastForwardedRef.current) return;
        onAboutDecode(true);
        if (overlayRef.current) {
          gsap.to(overlayRef.current, {
            autoAlpha: 0,
            duration: 1.8,
            delay: 0.4,
            ease: 'none',
            onComplete: () => {
              stateRef.current = 'gone';
              setOverlayRemoved(true);
              dv?.pause();
            },
          });
        }
        schedule(() => {
          stateRef.current = 'gone';
          onDiveComplete();
        }, 1200);
      }, revealAt);
    },
    [finishOverlay, onAboutDecode, onCursorTextChange, onDiveComplete, onDiveStart]
  );

  const startReturn = useCallback(() => {
    if (stateRef.current === 'idle' || stateRef.current === 'returning') return;
    clearScheduled();
    stateRef.current = 'returning';
    setOverlayRemoved(false);
    setClickEnabled(false);
    onCursorTextChange(null);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    requestAnimationFrame(() => {
      if (!overlayRef.current) return;
      gsap.killTweensOf([
        overlayRef.current,
        loopWrapRef.current,
        diveWrapRef.current,
        shadeRef.current,
        line1Ref.current,
        line2Ref.current,
        cornerRef.current,
        skipBtnRef.current,
        hairlineRef.current,
        bootWrapRef.current,
      ]);

      gsap.set(overlayRef.current, { autoAlpha: 0 });
      gsap.to(overlayRef.current, { autoAlpha: 1, duration: 0.5, ease: 'sine.inOut' });

      if (reduced) {
        if (diveWrapRef.current) gsap.set(diveWrapRef.current, { opacity: 0 });
        if (loopWrapRef.current) gsap.set(loopWrapRef.current, { opacity: 1, autoAlpha: 1 });
        if (line1Ref.current) gsap.set(line1Ref.current, { xPercent: 0, autoAlpha: 1 });
        if (line2Ref.current) gsap.set(line2Ref.current, { xPercent: 0, autoAlpha: 1 });
        if (cornerRef.current) gsap.set(cornerRef.current, { autoAlpha: 1 });
        if (skipBtnRef.current) gsap.set(skipBtnRef.current, { autoAlpha: 1 });
        if (hairlineRef.current) gsap.set(hairlineRef.current, { autoAlpha: 1 });
        if (bootWrapRef.current) gsap.set(bootWrapRef.current, { opacity: 1 });
        startBootTyping();
        stateRef.current = 'idle';
        setClickEnabled(true);
        onReturnComplete();
        return;
      }

      if (loopWrapRef.current) gsap.set(loopWrapRef.current, { opacity: 1, autoAlpha: 1 });
      if (loopVideoRef.current) {
        loopVideoRef.current.currentTime = 0;
        loopVideoRef.current.pause();
      }
      if (line1Ref.current) gsap.set(line1Ref.current, { xPercent: -100, autoAlpha: 1 });
      if (line2Ref.current) gsap.set(line2Ref.current, { xPercent: 100, autoAlpha: 1 });
      if (cornerRef.current) gsap.set(cornerRef.current, { autoAlpha: 0 });
      if (skipBtnRef.current) gsap.set(skipBtnRef.current, { autoAlpha: 0 });
      if (hairlineRef.current) gsap.set(hairlineRef.current, { autoAlpha: 0 });
      if (bootWrapRef.current) gsap.set(bootWrapRef.current, { opacity: 0 });

      const dv = diveVideoRef.current;
      const rv = returnVideoRef.current;
      if (dv) {
        dv.pause();
        dv.style.opacity = '0';
      }
      if (diveWrapRef.current) gsap.set(diveWrapRef.current, { opacity: 1 });
      if (shadeRef.current) gsap.set(shadeRef.current, { opacity: 0 });

      let rdMs = 3700;
      if (rv) {
        rv.style.opacity = '1';
        rv.playbackRate = 1.4;
        try {
          rv.currentTime = 1.0;
          void rv.play().catch(() => {});
        } catch {
          // ignore
        }
        const rawDur = Number.isFinite(rv.duration) && rv.duration > 2 ? rv.duration : 6.16;
        rdMs = ((rawDur - 1.0) / 1.4) * 1000;
      }

      schedule(() => {
        if (shadeRef.current) {
          gsap.to(shadeRef.current, { opacity: 1, duration: 1.6, ease: 'sine.inOut' });
        }
      }, Math.max(200, rdMs - 1700));

      schedule(() => {
        if (loopVideoRef.current) {
          void loopVideoRef.current.play().catch(() => {});
        }
        if (line1Ref.current) gsap.to(line1Ref.current, { xPercent: 0, duration: 1.5, ease: 'power4.out' });
        if (line2Ref.current) gsap.to(line2Ref.current, { xPercent: 0, duration: 1.5, ease: 'power4.out' });
        if (cornerRef.current) {
          gsap.to(cornerRef.current, { autoAlpha: 1, duration: 0.8 });
          decodeElement(cornerRef.current, { staggerMs: 12.5 });
        }
        if (skipBtnRef.current) gsap.to(skipBtnRef.current, { autoAlpha: 1, duration: 0.8 });
        if (hairlineRef.current) gsap.to(hairlineRef.current, { autoAlpha: 1, duration: 0.8 });
        if (bootWrapRef.current) gsap.to(bootWrapRef.current, { opacity: 1, duration: 0.5 });
        startBootTyping();
        stateRef.current = 'idle';
        setClickEnabled(true);
        onReturnComplete();
      }, Math.max(500, rdMs - 550));

      schedule(() => {
        if (diveWrapRef.current) {
          gsap.to(diveWrapRef.current, {
            opacity: 0,
            duration: 0.45,
            ease: 'sine.inOut',
            onComplete: () => {
              rv?.pause();
            },
          });
        }
      }, Math.max(600, rdMs - 450));
    });
  }, [onCursorTextChange, onReturnComplete, startBootTyping]);

  useImperativeHandle(
    ref,
    () => ({
      triggerDive: (fast = false) => startDive(fast),
      triggerReturn: () => startReturn(),
      isShowingHero: () => stateRef.current === 'idle' || stateRef.current === 'diving',
    }),
    [startDive, startReturn]
  );

  // Wheel / touch intent while hero is idle or mid-dive
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (stateRef.current === 'idle' && e.deltaY > 12) {
        startDive(false);
      } else if (
        stateRef.current === 'diving' &&
        e.deltaY > 12 &&
        !fastForwardedRef.current &&
        (diveVideoRef.current?.currentTime ?? 0) > 2.2
      ) {
        fastForwardedRef.current = true;
        finishOverlay(0.8, true, 250);
      }
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const dy = touchStartY - (e.touches[0]?.clientY ?? 0);
      if (stateRef.current === 'idle' && dy > 26) {
        startDive(false);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [finishOverlay, startDive]);

  if (overlayRemoved) return null;

  return (
    <section
      ref={overlayRef}
      aria-label="Hero introduction"
      className="fixed inset-0 z-30 overflow-hidden bg-[#0b0908]"
    >
      {/* Layer 1: Loop Video + scrim + grain */}
      <div ref={loopWrapRef} className="absolute inset-0 z-[1]">
        <video
          ref={loopVideoRef}
          src={MEDIA.heroLoopVideo}
          poster={MEDIA.heroPoster}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-scrim pointer-events-none absolute inset-0" />
        <div className="grain-layer" />
      </div>

      {/* Layer 2: CRT Boot text pinned to video CRT rectangle */}
      <div
        ref={bootWrapRef}
        className="crt-boot-text pointer-events-none absolute z-[2]"
        style={{
          left: `${bootBoxStyle.left}px`,
          top: `${bootBoxStyle.top}px`,
          fontSize: `${bootBoxStyle.fontSize}px`,
        }}
        aria-hidden="true"
      >
        {bootDisplay.split('\n').map((line, i, arr) => {
          const hasPrompt = line.startsWith('>');
          return (
            <div key={i}>
              {hasPrompt ? (
                <>
                  <span style={{ color: '#ff7a2a' }}>&gt;</span>
                  <span>{line.slice(1)}</span>
                </>
              ) : (
                <span>{line}</span>
              )}
              {i === arr.length - 1 && <span className="crt-caret">_</span>}
            </div>
          );
        })}
      </div>

      {/* Layer 3: Full-screen click layer */}
      {clickEnabled && (
        <button
          type="button"
          aria-label="Enter portfolio"
          onClick={() => startDive(false)}
          onMouseEnter={() => onCursorTextChange('Click to enter')}
          onMouseLeave={() => onCursorTextChange(null)}
          className="absolute inset-0 z-[4] cursor-pointer bg-transparent"
        />
      )}

      {/* Layer 4: Dive & Return Video Wrapper */}
      <div
        ref={diveWrapRef}
        className="pointer-events-none absolute inset-0 z-[5] bg-[#140602] opacity-0"
      >
        <video
          ref={diveVideoRef}
          src={MEDIA.diveVideo}
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <video
          ref={returnVideoRef}
          src={MEDIA.returnVideo}
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover opacity-0"
        />
        <div ref={shadeRef} className="hero-scrim pointer-events-none absolute inset-0" />
      </div>

      {/* Layer 5: Giant Two-Line Headline */}
      <h1
        className="pointer-events-none absolute right-0 left-0 z-[6] font-bold text-[#f2ede6]"
        style={{
          top: 'clamp(76px, calc(58px + 3.6vw), 140px)',
          fontSize: 'clamp(44px, 8.2vw, 134px)',
          lineHeight: 0.94,
          letterSpacing: '-0.055em',
        }}
      >
        <span
          ref={line1Ref}
          className="block w-full"
          style={{ paddingLeft: 'calc(var(--pad) + 0.2vw)' }}
        >
          JAGANNATHA
        </span>
        <span
          ref={line2Ref}
          className="block w-full"
          style={{ paddingLeft: 'calc(var(--pad) + 0.2vw)' }}
        >
          V MURTHY
        </span>
      </h1>

      {/* Corner Copy */}
      <p
        ref={cornerRef}
        className="pointer-events-none absolute z-[6] text-[#f2ede6] max-lg:bottom-[150px] max-lg:left-[var(--pad)] max-lg:right-auto max-sm:bottom-[144px] max-sm:text-[10.5px] lg:right-[calc(var(--pad)+12px)] lg:bottom-[calc(86px+1.6vw)] lg:text-right"
        style={{
          fontSize: 'var(--small)',
          lineHeight: 1.48,
          letterSpacing: '0.04em',
        }}
      >
        FINAL-YEAR CS ENGINEER IN
        <br />
        BENGALURU BUILDING APPLIED AI,
        <br />
        IOT &amp; FULL-STACK WEB SYSTEMS.
      </p>

      {/* Skip Intro */}
      <button
        ref={skipBtnRef}
        type="button"
        onClick={() => startDive(true)}
        onMouseEnter={() => {
          onCursorTextChange(null);
          if (skipTextRef.current) hoverScrambleElement(skipTextRef.current);
        }}
        className="absolute z-[6] flex cursor-pointer items-center gap-1.5 pb-2.5 text-[#f2ede6] transition-colors hover:text-[#ff8a3d] max-lg:bottom-[100px] lg:bottom-[44px]"
        style={{
          left: 'var(--pad)',
          fontSize: 'var(--small)',
          letterSpacing: '0.04em',
        }}
      >
        <span ref={skipTextRef}>SKIP INTRO</span>
        <ArrowRightIcon />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-[1px] bg-[rgba(242,237,230,0.5)]"
          style={{ width: 'calc(100% + 40px)' }}
        />
      </button>

      {/* Full-width hairline */}
      <div
        ref={hairlineRef}
        aria-hidden="true"
        className="pointer-events-none absolute right-0 left-0 z-[6] h-[1px] bg-[rgba(242,237,230,0.2)] max-lg:bottom-[86px] lg:bottom-[39px]"
      />
    </section>
  );
});
