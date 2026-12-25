const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const activeTimers = new WeakMap<HTMLElement, number[]>();

function clearElementTimers(el: HTMLElement) {
  const existing = activeTimers.get(el);
  if (existing) {
    existing.forEach((id) => window.clearTimeout(id));
    activeTimers.delete(el);
  }
}

/**
 * Splits text nodes inside an element into word (.sc-w) and character (.sc-c) spans
 * while keeping inline SVG icons and <br> elements untouched.
 */
export function splitScrambleElement(el: HTMLElement, hideInitially = true): HTMLElement[] {
  if (el.dataset.splitDone === '1') {
    return Array.from(el.querySelectorAll<HTMLElement>('.sc-c'));
  }

  const processNode = (node: ChildNode): Node => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || '';
      const frag = document.createDocumentFragment();
      const parts = text.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          const sp = document.createElement('span');
          sp.className = 'sc-c';
          sp.dataset.o = part;
          sp.textContent = part;
          if (hideInitially && !prefersReducedMotion()) {
            sp.style.opacity = '0';
          }
          frag.appendChild(sp);
        } else {
          const wordSpan = document.createElement('span');
          wordSpan.className = 'sc-w';
          for (const ch of Array.from(part)) {
            const chSpan = document.createElement('span');
            chSpan.className = 'sc-c';
            chSpan.dataset.o = ch;
            chSpan.textContent = ch;
            if (hideInitially && !prefersReducedMotion()) {
              chSpan.style.opacity = '0';
            }
            wordSpan.appendChild(chSpan);
          }
          frag.appendChild(wordSpan);
        }
      }
      return frag;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const elNode = node as HTMLElement;
      const tag = elNode.tagName.toLowerCase();
      if (tag === 'svg' || tag === 'br') {
        return elNode.cloneNode(true);
      }
      const clone = elNode.cloneNode(false) as HTMLElement;
      Array.from(elNode.childNodes).forEach((child) => {
        clone.appendChild(processNode(child));
      });
      return clone;
    }

    return node.cloneNode(true);
  };

  const newChildren = Array.from(el.childNodes).map(processNode);
  el.innerHTML = '';
  newChildren.forEach((child) => el.appendChild(child));
  el.dataset.splitDone = '1';

  return Array.from(el.querySelectorAll<HTMLElement>('.sc-c'));
}

export function hideScrambleElement(el: HTMLElement) {
  clearElementTimers(el);
  const chars = splitScrambleElement(el, true);
  if (prefersReducedMotion()) return;
  chars.forEach((c) => {
    c.style.opacity = '0';
  });
}

export function flattenScrambleElement(el: HTMLElement) {
  if (el.dataset.splitDone !== '1') return;
  const chars = Array.from(el.querySelectorAll<HTMLElement>('.sc-c'));
  chars.forEach((c) => {
    c.textContent = c.dataset.o ?? c.textContent;
    c.style.opacity = '1';
  });

  // Replace word/char wrappers with clean text nodes while keeping inline SVGs, <br>, and nested element structure
  const unwrap = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const elChild = child as HTMLElement;
        if (elChild.classList.contains('sc-w') || elChild.classList.contains('sc-c')) {
          const text = elChild.textContent ?? '';
          node.replaceChild(document.createTextNode(text), elChild);
        } else if (elChild.tagName.toLowerCase() !== 'svg' && elChild.tagName.toLowerCase() !== 'br') {
          unwrap(elChild);
        }
      }
    });
    node.normalize();
  };

  unwrap(el);
  delete el.dataset.splitDone;
}

export function showScrambleImmediate(el: HTMLElement) {
  clearElementTimers(el);
  if (el.dataset.splitDone === '1') {
    flattenScrambleElement(el);
    return;
  }
  el.style.opacity = '1';
}

/**
 * Decodes an element's characters sequentially: each character appears,
 * flickers randomly between "0" and "1" for revealDelayMs, then resolves.
 * Once all characters settle, restores continuous text nodes for smooth
 * real-time translation.
 */
export function decodeElement(
  el: HTMLElement,
  options: { staggerMs?: number; revealDelayMs?: number; tickMs?: number } = {}
) {
  if (
    document.documentElement.classList.contains('translated-ltr') ||
    document.documentElement.classList.contains('translated-rtl')
  ) {
    showScrambleImmediate(el);
    return;
  }
  const chars = splitScrambleElement(el, true);
  clearElementTimers(el);

  if (prefersReducedMotion()) {
    showScrambleImmediate(el);
    return;
  }

  const staggerMs = options.staggerMs ?? 20;
  const revealDelayMs = options.revealDelayMs ?? 190;
  const tickMs = options.tickMs ?? 48;
  const timers: number[] = [];

  chars.forEach((charEl, idx) => {
    const orig = charEl.dataset.o ?? charEl.textContent ?? '';
    if (!orig || /^\s+$/.test(orig)) {
      charEl.textContent = orig;
      charEl.style.opacity = '1';
      return;
    }

    const startDelay = idx * staggerMs;
    const tStart = window.setTimeout(() => {
      charEl.style.opacity = '1';
      const steps = Math.max(2, Math.floor(revealDelayMs / tickMs));
      for (let s = 0; s < steps; s++) {
        const tTick = window.setTimeout(() => {
          charEl.textContent = Math.random() < 0.5 ? '0' : '1';
        }, s * tickMs);
        timers.push(tTick);
      }
      const tEnd = window.setTimeout(() => {
        charEl.textContent = orig;
      }, revealDelayMs);
      timers.push(tEnd);
    }, startDelay);

    timers.push(tStart);
  });

  // After all characters finish resolving, merge back into real text nodes for Google Translate
  const totalMs = Math.max(0, chars.length - 1) * staggerMs + revealDelayMs + 60;
  const tFlatten = window.setTimeout(() => {
    flattenScrambleElement(el);
  }, totalMs);
  timers.push(tFlatten);

  activeTimers.set(el, timers);
}

/**
 * Hover re-decode: keeps characters visible and flickers each character sequentially
 * through 0/1 with 20ms stagger, then restores continuous text nodes.
 */
export function hoverScrambleElement(el: HTMLElement) {
  if (prefersReducedMotion()) return;
  if (
    document.documentElement.classList.contains('translated-ltr') ||
    document.documentElement.classList.contains('translated-rtl')
  ) {
    return;
  }
  const chars = splitScrambleElement(el, false);
  clearElementTimers(el);
  const timers: number[] = [];

  chars.forEach((charEl, idx) => {
    const orig = charEl.dataset.o ?? charEl.textContent ?? '';
    if (!orig || /^\s+$/.test(orig)) return;
    charEl.style.opacity = '1';
    const base = idx * 20;
    const t1 = window.setTimeout(() => {
      charEl.textContent = Math.random() < 0.5 ? '0' : '1';
    }, base);
    const t2 = window.setTimeout(() => {
      charEl.textContent = Math.random() < 0.5 ? '0' : '1';
    }, base + 65);
    const t3 = window.setTimeout(() => {
      charEl.textContent = Math.random() < 0.5 ? '0' : '1';
    }, base + 130);
    const tEnd = window.setTimeout(() => {
      charEl.textContent = orig;
    }, base + 195);
    timers.push(t1, t2, t3, tEnd);
  });

  const totalMs = Math.max(0, chars.length - 1) * 20 + 240;
  const tFlatten = window.setTimeout(() => {
    flattenScrambleElement(el);
  }, totalMs);
  timers.push(tFlatten);

  activeTimers.set(el, timers);
}

/**
 * Scrambles a single string value into a DOM node (used for loader subtitle & cursor bubble).
 */
export function scrambleString(
  el: HTMLElement,
  target: string,
  options: { durationMs?: number; chars?: string } = {}
) {
  if (prefersReducedMotion()) {
    el.textContent = target;
    return;
  }
  const charset = options.chars ?? '01';
  const durationMs = options.durationMs ?? 650;
  const start = performance.now();
  let rafId = 0;

  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / durationMs);
    const resolvedCount = Math.floor(progress * target.length);
    let out = '';
    for (let i = 0; i < target.length; i++) {
      if (target[i] === ' ') {
        out += ' ';
      } else if (i < resolvedCount) {
        out += target[i];
      } else {
        out += charset[Math.floor(Math.random() * charset.length)];
      }
    }
    el.textContent = out;
    if (progress < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      el.textContent = target;
    }
  };

  rafId = requestAnimationFrame(step);
  return () => cancelAnimationFrame(rafId);
}
