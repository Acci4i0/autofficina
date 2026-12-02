// Porting di 38463 v() (hero "Recent Work" → lista servizi) + 44083 (parallax).
import { canHover, hoverMQ, mobileMQ, isReduced } from '../core/env.js';
import { NativeVideo, MediaLayer } from './video.js';
import { scrollTo } from '../core/lenis.js';

// 44083: useScroll({ target, offset: ["0 100vh", "100vh 0"] }) → useTransform([0,1], ["-amount","amount"])
export function initParallax(el, amount = 20) {
  if (!el || isReduced() || !window.Motion) { if (el) el.style.transform = 'none'; return; }
  window.Motion.scroll((progress) => {
    el.style.transform = `translateY(${-amount + 2 * amount * progress}%)`;
  }, { target: el, offset: ['0 100vh', '100vh 0'] });
}

export function initHero(section) {
  if (!section) return;
  const media = section.querySelector('.hero__media');
  initParallax(media, 30); // amount "30%"

  let x = -1;      // indice attivo (f)
  let b = false;   // pointer entrato nell'hero (j)
  let N = true;    // hero in viewport (w)

  // Reel: VimeoVideo paused:false toInitialize forcePreload autoPlay, res desktop default / mobile "low"
  const reelEl = section.querySelector('[data-reel]');
  const reelSources = () => {
    const vertical = mobileMQ.matches; // adattamento: sotto i 768px il reel verticale (vedi report)
    const ds = reelEl.dataset;
    return {
      high: vertical ? ds.vHigh : ds.hHigh,
      low: vertical ? ds.vLow : ds.hLow,
      poster: vertical ? ds.vPoster : ds.hPoster,
      res: canHover() ? undefined : 'low',
    };
  };
  const reel = reelEl && new NativeVideo({ el: reelEl, ...reelSources(), paused: false, toInitialize: true, autoPlay: true, forcePreload: true });
  const refreshReel = () => reel && reel.set(reelSources());
  mobileMQ.addEventListener('change', refreshReel);
  hoverMQ.addEventListener('change', refreshReel);

  // Layer dei servizi: renderizzati solo su dispositivi con hover (k || r)
  const items = [...section.querySelectorAll('[data-hero-item]')];
  const layerEls = [...section.querySelectorAll('[data-hero-layer]')];
  const layers = layerEls.map((el) => (canHover() ? new MediaLayer(el, { isHover: true, playPreloaded: true }) : null));

  const render = () => {
    const showReel = x === -1; // R
    if (reelEl) {
      reelEl.hidden = !showReel;
      if (reel) reel.set({ paused: !showReel });
    }
    layers.forEach((layer, i) => {
      if (!layer) return;
      const r = x === i;
      layerEls[i].classList.toggle('is-hidden', !r); // opacity-100 / opacity-0 pointer-events-none (istantaneo)
      layer.set({
        active: N && r,
        preloadPlayback: N && canHover() && b && !r,
        res: undefined,
      });
    });
    items.forEach((a, i) => a.classList.toggle('is-active', x === i));
  };

  const A = () => { if (canHover() && !b) { b = true; render(); } };
  section.addEventListener('pointerenter', A);
  section.addEventListener('pointermove', () => { if (!b) A(); });
  items.forEach((a, i) => a.addEventListener('mouseenter', () => { if (canHover()) { A(); x = i; render(); } }));

  // IntersectionObserver threshold 0 sull'hero
  new IntersectionObserver(([e]) => { N = !!(e && e.isIntersecting); render(); }, { threshold: 0 }).observe(section);

  // C(): click sul velo → lenis.scrollTo("#content", { offset: 0 }). In newland il velo è coperto dal media (z-1).
  const veil = section.querySelector('.hero__veil');
  veil && veil.addEventListener('click', () => scrollTo('#content', { offset: 0 }));

  render();
}
