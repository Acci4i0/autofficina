// Transizione di pagina e stato di caricamento.
// 83799: fade di entrata opacity 0 → 1, 0.3s, ease [0, 0, 0.58, 1]
// 67914 W(): body.loading al click su un link interno, rimosso 100ms dopo il montaggio
// 67914 I(): reset dello scroll al cambio pagina + ritorno alla posizione dalle schede di dettaglio
import { EASE, isReduced } from './env.js';
import { scrollTo } from './lenis.js';

const RETURN_PATH = 'pollesel:return-scroll:path';
const RETURN_Y = 'pollesel:return-scroll:y';
const SKIP_RESET = 'pollesel:skip-next-scroll-reset';
// equivalente di /^\/work\/[^/]+\/?$/; senza ^ perché su GitHub Pages il sito vive sotto /autofficina/
const DETAIL_RE = /\/auto\/[^/]+\/?$/;

export function pageEnter() {
  const page = document.querySelector('[data-page]');
  if (!page) return;
  if (isReduced() || !window.Motion) { page.style.opacity = '1'; return; }
  window.Motion.animate(page, { opacity: [0, 1] }, { duration: 0.3, ease: EASE.out });
}

export function loadingCursor() {
  const path = location.pathname;
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a');
    if (!a || !a.href || /^(javascript|mailto|tel):/.test(a.getAttribute('href') || '')) return;
    let url; try { url = new URL(a.href); } catch { return; }
    if (url.origin !== location.origin) return;
    if (DETAIL_RE.test(url.pathname) && url.pathname !== path) {
      sessionStorage.setItem(RETURN_PATH, path);
      sessionStorage.setItem(RETURN_Y, String(window.scrollY || document.documentElement.scrollTop));
    }
    document.body.classList.add('loading');
  }, true);
  document.addEventListener('submit', (e) => {
    const f = e.target; if (f && f.method === 'get') document.body.classList.add('loading');
  }, true);
  setTimeout(() => document.body.classList.remove('loading'), 100);
  window.addEventListener('pageshow', () => document.body.classList.remove('loading'));
}

export function scrollReset() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const path = location.pathname;
  if (sessionStorage.getItem(SKIP_RESET) === 'true') {
    sessionStorage.removeItem(SKIP_RESET); sessionStorage.removeItem(RETURN_PATH); sessionStorage.removeItem(RETURN_Y);
  }
  if (sessionStorage.getItem(RETURN_PATH) === path && !path.endsWith('/auto/')) {
    const y = Number(sessionStorage.getItem(RETURN_Y) || 0);
    sessionStorage.removeItem(RETURN_PATH); sessionStorage.removeItem(RETURN_Y);
    requestAnimationFrame(() => scrollTo(y, { immediate: true }));
    return;
  }
  scrollTo(0, { immediate: true });
}

// --scrollbarWidth (67914 I(): aggiornato su visualViewport resize)
export function scrollbarVar() {
  const set = () => document.body.style.setProperty('--scrollbarWidth', `${window.innerWidth - document.body.clientWidth}px`);
  set();
  window.visualViewport && window.visualViewport.addEventListener('resize', set);
}
