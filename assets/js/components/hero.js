// Hero in stile newland: porting di 38463 v() ("Recent Work" → lista servizi) + 44083 (parallax).
// - parallax: useScroll({ target, offset: ["0 100vh", "100vh 0"] }) → y da -30% a +30%
// - hover su una voce (solo hover reale): sfondo sostituito subito dal servizio, voce nel colore d'accento,
//   categoria visibile a sinistra, titolo sostituito dalla riga alternativa; nessuna transizione
// - il primo pointerenter sull'hero prepara le immagini degli altri servizi (preload)
// Pollesel: i layer dei servizi sono foto (newland usa video).
import { canHover, isReduced } from '../core/env.js';
import { initVideo } from './stage.js';

function initParallax(el, amount) {
  if (!el || isReduced() || !window.Motion || !window.Motion.scroll) { if (el) el.style.transform = 'none'; return; }
  window.Motion.scroll((progress) => {
    el.style.transform = `translateY(${-amount + 2 * amount * progress}%)`;
  }, { target: el.parentElement, offset: ['0 100vh', '100vh 0'] });
}

export function initHero(section) {
  if (!section) return;
  initParallax(section.querySelector('.hero__media'), 30);

  const reel = initVideo(section.querySelector('[data-reel]'));
  const items = [...section.querySelectorAll('[data-hero-item]')];
  const layers = [...section.querySelectorAll('[data-hero-layer]')];
  let x = -1;        // voce attiva
  let primed = false; // pointer entrato nell'hero
  let inView = true;

  const prime = () => {
    if (primed || !canHover()) return;
    primed = true;
    layers.forEach((l) => {
      const img = l.querySelector('img');
      if (img && img.dataset.srcset) { img.srcset = img.dataset.srcset; img.src = img.dataset.src; delete img.dataset.srcset; }
    });
  };

  const render = () => {
    const showReel = x === -1;
    if (reel) {
      reel.hidden = !showReel;
      if (!isReduced() && inView && showReel && reel.paused && reel.dataset.userPaused !== '1') { const p = reel.play(); p && p.catch(() => {}); }
      if ((!showReel || !inView) && !reel.paused) reel.pause();
    }
    layers.forEach((l, i) => l.classList.toggle('is-hidden', x !== i));
    items.forEach((a, i) => a.classList.toggle('is-active', x === i));
  };

  section.addEventListener('pointerenter', prime);
  section.addEventListener('pointermove', prime);
  items.forEach((a, i) => a.addEventListener('mouseenter', () => { if (canHover()) { prime(); x = i; render(); } }));

  // IntersectionObserver threshold 0: fuori vista il video si ferma
  new IntersectionObserver(([e]) => { inView = !!(e && e.isIntersecting); render(); }, { threshold: 0 }).observe(section);

  // Pausa / riproduci del reel
  const btn = section.querySelector('.hero__pause');
  if (btn && reel) {
    const sync = () => { btn.dataset.state = reel.paused ? 'paused' : 'playing'; btn.setAttribute('aria-label', reel.paused ? 'Riproduci video' : 'Metti in pausa il video'); };
    btn.addEventListener('click', () => {
      if (reel.paused) { reel.dataset.userPaused = '0'; x = -1; render(); const p = reel.play(); p && p.catch(() => {}); }
      else { reel.dataset.userPaused = '1'; reel.pause(); }
    });
    reel.addEventListener('play', sync); reel.addEventListener('pause', sync); sync();
    if (isReduced()) btn.hidden = true;
  }
  render();
}
