import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { scrambleString } from '../lib/scramble';

interface LoaderProps {
  onPageEnter: () => void;
  onComplete: () => void;
}

const SEGMENTS = 25;

export function Loader({ onPageEnter, onComplete }: LoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const segRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const t1 = window.setTimeout(() => onPageEnter(), 120);
      const t2 = window.setTimeout(() => {
        setHidden(true);
        onComplete();
      }, 240);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const counter = { val: 0 };
    const tl = gsap.timeline();
    let cancelScramble: (() => void) | undefined;

    if (visualRef.current) {
      tl.to(visualRef.current, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0);
    }

    tl.to(
      counter,
      {
        val: 100,
        duration: 2.2,
        ease: 'power1.inOut',
        onUpdate: () => {
          if (pctRef.current) {
            pctRef.current.textContent = `${Math.round(counter.val)}%`;
          }
        },
      },
      0.3
    );

    const activeSegs = segRefs.current.filter(Boolean);
    if (activeSegs.length > 0) {
      tl.set(activeSegs, { opacity: 1, stagger: 0.075 }, 0.6);
    }

    const tScramble = window.setTimeout(() => {
      if (statusRef.current) {
        cancelScramble = scrambleString(statusRef.current, 'Booting portfolio ...', {
          durationMs: 800,
          chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ01',
        });
      }
    }, 1600);

    if (visualRef.current) {
      tl.to(
        visualRef.current,
        { scale: 0.5, duration: 1.4, ease: 'power4.in' },
        2.6
      );
    }

    const tEnter = window.setTimeout(() => {
      onPageEnter();
    }, 3000);

    if (rootRef.current) {
      tl.to(
        rootRef.current,
        {
          autoAlpha: 0,
          duration: 0.8,
          ease: 'power2.inOut',
          onComplete: () => {
            setHidden(true);
            onComplete();
          },
        },
        3.0
      );
    }

    return () => {
      tl.kill();
      cancelScramble?.();
      window.clearTimeout(tScramble);
      window.clearTimeout(tEnter);
    };
  }, [onPageEnter, onComplete]);

  if (hidden) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] grid place-items-center bg-[#101010]"
      aria-label="Loading portfolio"
    >
      <div
        ref={visualRef}
        className="opacity-0"
        style={{
          width: 'min(420px, 78vw)',
          fontSize: 'var(--small)',
          letterSpacing: '0.04em',
        }}
      >
        <div className="mb-3 flex items-baseline justify-between">
          <span className="font-bold text-[#f2ede6]" style={{ fontSize: '1.25em', letterSpacing: '-0.02em' }}>
            Jagannatha
          </span>
          <span ref={pctRef} className="font-bold tabular-nums text-[#ff8a3d]">
            0%
          </span>
        </div>

        <div
          className="grid h-3 gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${SEGMENTS}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {Array.from({ length: SEGMENTS }).map((_, idx) => (
            <div
              key={idx}
              ref={(el) => {
                segRefs.current[idx] = el;
              }}
              className="h-full bg-[#ff8a3d] opacity-0"
              style={{ transform: 'skewX(-18deg)' }}
            />
          ))}
        </div>

        <div ref={statusRef} className="mt-3 text-[rgba(242,237,230,0.72)]">
          BOOTING ...
        </div>
      </div>
    </div>
  );
}
