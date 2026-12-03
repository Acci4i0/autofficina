// Servizi, porting di CarRange / DesktopCarRange / DesktopCarRangeTile / MobileCarRange (porsche.com).
import { canHover, isReduced } from '../core/env.js';
import { applyClassWhenScrollInto } from '../core/reveal.js';

const PER_ROW = 3;
const RESIZE_MS = 150; // DesktopCarRange: X = 150, transizioni sospese durante il resize

export function initCars(section) {
  if (!section) return;
  // Titolo: 1.2s da +40px
  applyClassWhenScrollInto(section.querySelectorAll('.cars__headline'));
  // Tile: .6s cubic-bezier(0,0,.2,1) da +30px ("CarRange__shown"), rootMargin -10px come le tile
  applyClassWhenScrollInto(section.querySelectorAll('.a-tile-fast'), 'is-in', '-10px 0px');

  // Sfondo bianco ↔ #010205 e colore del titolo in 1.2s cubic-bezier(.4,0,.5,1) (toDark / toWhite)
  const io = new IntersectionObserver(([e]) => { section.classList.toggle('is-dark', e.isIntersecting); }, { rootMargin: '-45% 0px -45% 0px' });
  io.observe(section);

  // Desktop: Porsche usa coppie (55% / 45%); qui file da 3: in hover 40%, le altre due della fila 30%, width .6s
  const wrap = section.querySelector('.cars__wrap');
  if (wrap) {
    const tiles = [...wrap.querySelectorAll('.car')];
    const setHover = (n) => tiles.forEach((t, i) => {
      t.classList.toggle('is-hovered', i === n);
      t.classList.toggle('is-shrunk', n !== null && i !== n && Math.floor(i / PER_ROW) === Math.floor(n / PER_ROW));
      t.querySelectorAll('.car__cta').forEach((c) => {
        if (n === null) { if (c.classList.contains('is-show')) { c.classList.remove('is-show'); c.classList.add('is-hide'); } }
        else if (i === n) { c.classList.remove('is-hide'); c.classList.add('is-show'); }
        else if (c.classList.contains('is-show')) { c.classList.remove('is-show'); c.classList.add('is-hide'); }
      });
    });
    tiles.forEach((t, i) => {
      t.addEventListener('mouseenter', () => canHover() && setHover(i));
      t.addEventListener('focusin', () => setHover(i));
      t.addEventListener('mouseleave', () => setHover(null));
    });
    let r = null;
    window.addEventListener('resize', () => { wrap.classList.add('is-resizing'); clearTimeout(r); r = setTimeout(() => wrap.classList.remove('is-resizing'), RESIZE_MS); });
  }

  // Mobile: carosello con indicatori; avanzamento automatico ogni 9.5s (barra "progressionBar")
  const track = section.querySelector('.cars__track');
  const pag = section.querySelector('.paginator');
  if (track && pag) {
    const slides = [...track.children];
    const dots = slides.map((_, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Servizio ${i + 1} di ${slides.length}`);
      b.appendChild(document.createElement('span')); pag.appendChild(b);
      b.addEventListener('click', () => go(i, true)); return b;
    });
    let cur = 0, timer = null, inView = false;
    const mark = (i) => {
      dots.forEach((d, k) => {
        d.classList.toggle('is-previous', k === cur && k !== i);
        if (k !== i && k !== cur) d.classList.remove('is-previous');
        d.classList.toggle('is-selected', k === i);
        d.classList.remove('is-running');
      });
      void dots[i].offsetWidth; if (!isReduced()) dots[i].classList.add('is-running');
      cur = i;
    };
    const go = (i, user) => {
      track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: 'smooth' });
      mark(i); arm(user);
    };
    const arm = () => { clearTimeout(timer); if (!inView || isReduced()) return; timer = setTimeout(() => go((cur + 1) % slides.length), 9500); };
    track.addEventListener('scroll', () => {
      const i = Math.round(track.scrollLeft / (slides[0].offsetWidth + parseFloat(getComputedStyle(track).columnGap || 0)));
      if (i !== cur && slides[i]) { mark(i); arm(); }
    }, { passive: true });
    new IntersectionObserver(([e]) => { inView = e.intersectionRatio === 1 || e.isIntersecting; arm(); }, { threshold: [0, 1] }).observe(track);
    mark(0);
  }
}
