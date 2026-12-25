import { useEffect, useRef, useState } from 'react';
import { Github, Linkedin, Mail, FileText } from 'lucide-react';
import { PROFILE, MEDIA } from '../data/profile';
import { ArrowRightIcon } from './Icons';
import { decodeElement, hideScrambleElement, hoverScrambleElement } from '../lib/scramble';
import { TranslateWidget } from './TranslateWidget';

interface HeaderChromeProps {
  entered: boolean;
  onNavigate: (target: 'home' | 'offer' | 'projects' | 'dossier') => void;
}

const MENU_ITEMS: { id: 'home' | 'offer' | 'projects' | 'dossier'; label: string; code: string }[] = [
  { id: 'home', label: '/ HOME', code: '00' },
  { id: 'offer', label: '/ PROFILE & WORK', code: '01' },
  { id: 'projects', label: '/ PROJECTS', code: '02' },
  { id: 'dossier', label: '/ CREDENTIALS', code: '03' },
];

export function HeaderChrome({ entered, onNavigate }: HeaderChromeProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const subRef = useRef<HTMLSpanElement>(null);
  const menuLabelRef = useRef<HTMLSpanElement>(null);
  const exploreRef = useRef<HTMLSpanElement>(null);
  const pillLabelRef = useRef<HTMLSpanElement>(null);
  const menuRowRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const menuAreaRef = useRef<HTMLDivElement>(null);
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!entered) {
      [wordmarkRef, subRef, menuLabelRef, exploreRef, pillLabelRef].forEach((r) => {
        if (r.current) hideScrambleElement(r.current);
      });
      return;
    }

    const t = window.setTimeout(() => {
      if (wordmarkRef.current) decodeElement(wordmarkRef.current, { staggerMs: 40 });
      if (subRef.current) decodeElement(subRef.current, { staggerMs: 12.5 });
      if (menuLabelRef.current) decodeElement(menuLabelRef.current, { staggerMs: 40 });
      if (exploreRef.current) decodeElement(exploreRef.current, { staggerMs: 30 });
      if (pillLabelRef.current) decodeElement(pillLabelRef.current, { staggerMs: 12.5 });
    }, 500);

    return () => window.clearTimeout(t);
  }, [entered]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (menuOpen) {
      menuRowRefs.current.forEach((el) => {
        if (el) hideScrambleElement(el);
      });
      openTimerRef.current = window.setTimeout(() => {
        menuRowRefs.current.forEach((el) => {
          if (el) decodeElement(el, { staggerMs: 20, revealDelayMs: 150 });
        });
      }, 260);
    }
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, [menuOpen]);

  const handleNavClick = (id: 'home' | 'offer' | 'projects' | 'dossier') => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Fixed Top Navigation */}
      <header
        className="pointer-events-none fixed top-0 right-0 left-0 z-50 flex items-start justify-between"
        style={{ padding: '0 var(--pad)' }}
      >
        {/* Left: Wordmark + descriptor */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          onMouseEnter={() => {
            if (wordmarkRef.current) hoverScrambleElement(wordmarkRef.current);
          }}
          className="pointer-events-auto flex cursor-pointer items-center gap-[18px] pt-4 text-left text-[#f2ede6] transition-colors hover:text-[#ff8a3d]"
        >
          <span
            ref={wordmarkRef}
            className="whitespace-nowrap font-bold leading-none"
            style={{
              fontSize: 'clamp(17px, 1.75vw, 26px)',
              letterSpacing: '-0.045em',
            }}
          >
            JAGANNATHA
          </span>
          <span
            ref={subRef}
            className="hidden border-l border-[rgba(242,237,230,0.2)] pl-[18px] text-[rgba(242,237,230,0.82)] lg:block"
            style={{
              fontSize: 'max(8.5px, 0.68vw)',
              lineHeight: 1.35,
              letterSpacing: '0.04em',
            }}
          >
            BENGALURU, INDIA
            <br />
            AI · IOT · FULL-STACK
          </span>
        </button>

        {/* Center: Hanging MENU Tab */}
        <div
          ref={menuAreaRef}
          className="pointer-events-auto absolute top-0 left-1/2 -translate-x-1/2"
          onMouseEnter={() => setMenuOpen(true)}
          onMouseLeave={() => setMenuOpen(false)}
        >
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-b-[10px] border border-t-0 border-[rgba(242,237,230,0.2)] bg-[#101010] text-[#f2ede6] transition-colors hover:border-[rgba(255,138,61,0.5)] hover:text-[#ff8a3d]"
            style={{
              width: 'clamp(108px, 8.2vw, 122px)',
              fontSize: 'var(--small)',
              letterSpacing: '0.04em',
            }}
          >
            <span className="flex w-[9px] flex-col gap-[2px]" aria-hidden="true">
              <span className="h-[1px] w-full bg-current" />
              <span className="h-[1px] w-full bg-current" />
              <span className="h-[1px] w-full bg-current" />
            </span>
            <span ref={menuLabelRef} className="whitespace-nowrap">
              MENU
            </span>
          </button>

          {menuOpen && (
            <nav
              role="menu"
              aria-label="Primary sections"
              className="absolute top-[47px] left-1/2 min-w-[230px] -translate-x-1/2 rounded-b-[10px] border border-t-0 border-[rgba(242,237,230,0.2)] bg-[#101010] py-2.5 shadow-[0_24px_48px_rgba(0,0,0,0.7)]"
            >
              {MENU_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavClick(item.id)}
                  onMouseEnter={() => {
                    const el = menuRowRefs.current[idx];
                    if (el) hoverScrambleElement(el);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between px-[18px] py-[9px] text-left text-[#f2ede6] transition-colors hover:text-[#ff8a3d]"
                  style={{ fontSize: 'var(--small)', letterSpacing: '0.04em' }}
                >
                  <span
                    ref={(el) => {
                      menuRowRefs.current[idx] = el;
                    }}
                    className="whitespace-nowrap"
                  >
                    {item.label}
                  </span>
                  <span className="tabular-nums text-[rgba(242,237,230,0.5)]">
                    {item.code}
                  </span>
                </button>
              ))}
            </nav>
          )}
        </div>

        {/* Right: Translate Widget + EXPLORE -> */}
        <div className="pointer-events-auto flex items-center gap-4 pt-3.5">
          <TranslateWidget />
          <button
            type="button"
            onClick={() => handleNavClick('offer')}
            onMouseEnter={() => {
              if (exploreRef.current) hoverScrambleElement(exploreRef.current);
            }}
            className="hidden cursor-pointer items-center gap-1.5 text-[#f2ede6] transition-colors hover:text-[#ff8a3d] sm:flex"
            style={{ fontSize: 'var(--small)', letterSpacing: '0.04em' }}
          >
            <span ref={exploreRef} className="hidden whitespace-nowrap lg:inline">
              EXPLORE
            </span>
            <ArrowRightIcon />
          </button>
        </div>
      </header>

      {/* Bottom Floating Connect Pill */}
      <div
        className="fixed bottom-4 left-1/2 z-[45] flex -translate-x-1/2 items-center rounded-[12px] border border-[rgba(242,237,230,0.2)] bg-[#101010] shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
        style={{
          height: 'clamp(44px, 3.6vw, 50px)',
          padding: '0 clamp(16px, 1.8vw, 26px)',
          gap: 'clamp(14px, 1.3vw, 18px)',
        }}
      >
        <span
          ref={pillLabelRef}
          className="hidden whitespace-nowrap text-[rgba(242,237,230,0.82)] sm:inline"
          style={{ fontSize: 'var(--small)', letterSpacing: '0.04em' }}
        >
          CONNECT:
        </span>
        <a
          href={PROFILE.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          title="GitHub"
          className="flex items-center justify-center text-[#f2ede6] transition-colors hover:text-[#ff8a3d]"
        >
          <Github className="h-[17px] w-[17px]" />
        </a>
        <a
          href={PROFILE.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn profile"
          title="LinkedIn"
          className="flex items-center justify-center text-[#f2ede6] transition-colors hover:text-[#ff8a3d]"
        >
          <Linkedin className="h-[17px] w-[17px]" />
        </a>
        <a
          href={`mailto:${PROFILE.email}`}
          aria-label="Email Jagannatha"
          title={PROFILE.email}
          className="flex items-center justify-center text-[#f2ede6] transition-colors hover:text-[#ff8a3d]"
        >
          <Mail className="h-[17px] w-[17px]" />
        </a>
        <a
          href={MEDIA.resumePdf}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Resume PDF"
          title="Resume PDF"
          className="flex items-center justify-center text-[#f2ede6] transition-colors hover:text-[#ff8a3d]"
        >
          <FileText className="h-[17px] w-[17px]" />
        </a>
      </div>
    </>
  );
}
