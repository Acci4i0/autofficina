// Header in stile Vibrolux (layout-*.js: Header) + menu mobile newland (67914 f()).
// - isScrolled: scrollY > innerHeight × 1 (headerDesktop.scrolledAt = 1): il logo a sinistra sparisce (.25s),
//   il logo entra nel riquadro: x 4rem → 0, opacity 0 → 1, 0.5s power4.out (logoEnter); esce con scale .85, 0.5s (logoLeave)
// - inFooter: top del footer < innerHeight × 0.5 (headerFooterAt) → il riquadro si nasconde (.35s)
import { isReduced } from '../core/env.js';

const power4out = (t) => 1 - Math.pow(1 - t, 4);

export function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const footer = document.querySelector('footer');
  const pillLogo = header.querySelector('.pill__logo');
  let scrolled = null;

  const update = () => {
    // Vibrolux: scrollY > innerHeight × 1. L'hero newland è alto 100svh − 64px: il limite scende alla fine dell'hero
    // meno il fondo del logo, altrimenti il logo bianco passerebbe sulla fascia bianca prima di sparire
    const hero = document.querySelector('[data-hero]');
    const logo = header.querySelector('.site-header__logo');
    const limit = hero && logo ? Math.min(window.innerHeight, hero.offsetHeight - logo.getBoundingClientRect().bottom) : window.innerHeight;
    const s = window.scrollY > limit;
    if (s !== scrolled) {
      scrolled = s;
      header.classList.toggle('is-scrolled', s);
      if (pillLogo && window.Motion && !isReduced()) {
        if (s) window.Motion.animate(pillLogo, { opacity: [0, 1], x: ['4rem', 0], scale: 1 }, { duration: 0.5, ease: power4out });
      }
    }
    if (footer) {
      const t = footer.getBoundingClientRect().top;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      header.classList.toggle('in-footer', t < window.innerHeight * 0.5 || (atEnd && t < window.innerHeight));
    }
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  // Menu mobile (overlay newland, opacità 100ms)
  const burger = document.querySelector('[data-burger]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (!burger || !menu) return;
  let open = false;
  const render = () => {
    burger.classList.toggle('is-active', open);
    burger.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    if (open) menu.scrollTop = 0;
  };
  burger.addEventListener('click', () => { open = !open; render(); });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { open = false; render(); }));
  render();
}
