// Porting di applyClassWhenScrollInto (porsche.com, chunk applyClassWhenScrollInto.*.js).
// r(): IntersectionObserver con rootMargin "-80px 0px"; alla prima intersezione aggiunge la classe e smette di osservare.
// i(): variante a cascata, elemento n parte dopo n × (600 + 100) ms (non usata in home Porsche, esportata per le pagine).
// Movimento ridotto: la classe iniziale viene tolta (niente animazione), come config e() di Porsche.
import { isReduced } from './env.js';

const START = ['a-headline', 'a-button', 'a-tile', 'a-tile-fast'];

export function applyClassWhenScrollInto(els, endClass = 'is-in', rootMargin = '-80px 0px', onIn) {
  const list = [...els].filter(Boolean);
  if (isReduced()) { list.forEach((el) => START.forEach((c) => el.classList.remove(c))); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add(endClass); onIn && onIn(e.target); io.unobserve(e.target); }
    });
  }, { rootMargin });
  list.forEach((el) => io.observe(el));
}

export function applyClassStaggered(els, endClass = 'is-in', duration = 600, gap = 100, rootMargin = '-80px 0px') {
  const list = [...els].filter(Boolean);
  if (!list.length) return;
  if (isReduced()) { list.forEach((el) => START.forEach((c) => el.classList.remove(c))); return; }
  let done = false;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting && !done) {
        done = true;
        list.forEach((el, i) => setTimeout(() => el.classList.add(endClass), i * (duration + gap)));
        io.disconnect();
      }
    });
  }, { rootMargin });
  io.observe(list[0]);
}
