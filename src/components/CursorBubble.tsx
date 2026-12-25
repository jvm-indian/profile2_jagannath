import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { scrambleString } from '../lib/scramble';

interface CursorBubbleProps {
  text: string | null;
  dragging?: boolean;
}

export function CursorBubble({ text, dragging = false }: CursorBubbleProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const mouseRef = useRef({ x: -200, y: -200 });
  const posRef = useRef({ x: -200, y: -200 });
  const draggingRef = useRef(dragging);
  const hasMovedRef = useRef(false);

  useEffect(() => {
    draggingRef.current = dragging;
  }, [dragging]);

  useEffect(() => {
    if (!text || !labelRef.current) return;
    const cancel = scrambleString(labelRef.current, text.toUpperCase(), {
      durationMs: 520,
      chars: '01',
    });
    return () => cancel?.();
  }, [text]);

  useEffect(() => {
    const isTouch = window.matchMedia('(hover: none)').matches;
    if (isTouch) return;

    const onMove = (e: PointerEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      if (!hasMovedRef.current) {
        posRef.current.x = e.clientX;
        posRef.current.y = e.clientY;
        hasMovedRef.current = true;
      }
    };

    const tick = () => {
      const ratio = gsap.ticker.deltaRatio(60);
      const speed = draggingRef.current ? 0.75 : 0.15;
      const dt = 1 - Math.pow(1 - speed, ratio);
      posRef.current.x += (mouseRef.current.x - posRef.current.x) * dt;
      posRef.current.y += (mouseRef.current.y - posRef.current.y) * dt;
      if (wrapRef.current) {
        wrapRef.current.style.transform = `translate3d(${posRef.current.x + 18}px, ${posRef.current.y + 18}px, 0)`;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    gsap.ticker.add(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none fixed top-0 left-0 z-[90]"
      aria-hidden="true"
    >
      <div
        className={`cursor-bubble flex items-center gap-2 rounded-full border border-[rgba(255,138,61,0.7)] bg-[rgba(16,16,16,0.82)] px-3.5 py-2 backdrop-blur-[6px] ${
          text ? 'is-visible' : ''
        }`}
        style={{ fontSize: 'var(--small)', letterSpacing: '0.06em' }}
      >
        <span
          className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff8a3d]"
          style={{ boxShadow: '0 0 8px rgba(255,138,61,0.9)' }}
        />
        <span ref={labelRef} className="whitespace-nowrap text-[#f2ede6]">
          {text ?? ''}
        </span>
      </div>
    </div>
  );
}
