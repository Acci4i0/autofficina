// 67914 I(): <ReactLenis root> senza options → default di Lenis 1.2.3.
// Il wrapper React imposta autoRaf: true; il resto resta ai default:
// lerp 0.1, smoothWheel true, syncTouch false (touch nativo), syncTouchLerp 0.075,
// wheelMultiplier 1, touchMultiplier 1, duration undefined, overscroll true, anchors false.
import { isReduced } from './env.js';

let lenis = null;
const listeners = new Set();

export function initLenis() {
  if (isReduced() || !window.Lenis) {
    // Nessuno smooth scroll: inoltriamo lo scroll nativo con la stessa forma dell'evento Lenis.
    const emit = () => listeners.forEach((cb) => cb({ scroll: window.scrollY, isScrolling: false }));
    window.addEventListener('scroll', emit, { passive: true });
    return null;
  }
  lenis = new window.Lenis({ autoRaf: true });
  lenis.on('scroll', (e) => listeners.forEach((cb) => cb(e)));
  window.lenis = lenis;
  return lenis;
}

export const getLenis = () => lenis;

// a.xP(cb) di newland: callback a ogni scroll
export function onScroll(cb) { listeners.add(cb); return () => listeners.delete(cb); }

export function scrollTo(target, opts = {}) {
  if (lenis) { lenis.scrollTo(target, opts); return; }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  const y = typeof target === 'number' ? target : el ? el.getBoundingClientRect().top + window.scrollY + (opts.offset || 0) : 0;
  window.scrollTo({ top: y, behavior: 'auto' });
}
