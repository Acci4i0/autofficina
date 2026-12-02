// Stage della home (porsche.com HomeStage / HomeStageTile / PcomScrollIndicator / HomeStageVideoButton)
// + fascia contatti con lo stesso video (ShopFeed banner).
import { isReduced } from '../core/env.js';
import { applyClassWhenScrollInto } from '../core/reveal.js';

const verticalMQ = window.matchMedia('(max-width: 759.98px)'); // breakpoint PDS 760px

function source(video) {
  const d = video.dataset; const v = verticalMQ.matches;
  // risoluzione: 540p su mobile, 1080p altrove (come le rese "low/high" dei player)
  return v ? d.vLow : (window.innerWidth >= 1000 ? d.hHigh : d.hLow);
}

export function initVideo(video, { lazy = false } = {}) {
  if (!video) return null;
  const load = () => {
    const src = source(video);
    if (video.getAttribute('src') !== src) { video.src = src; video.load(); }
    if (!isReduced()) { const p = video.play(); p && p.catch(() => {}); }
  };
  if (isReduced()) return video;
  if (lazy) {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { load(); } else if (!video.paused) { video.pause(); }
      if (e.isIntersecting && video.paused && video.getAttribute('src')) { const p = video.play(); p && p.catch(() => {}); }
    }, { rootMargin: '200px 0px' });
    io.observe(video);
  } else load();
  verticalMQ.addEventListener('change', load);
  return video;
}

export function initStage(stage) {
  if (!stage) return;
  const video = initVideo(stage.querySelector('video'));

  // Titolo: 1.2s cubic-bezier(0,0,.2,1) da +40px · CTA e pausa: .4s ritardo .6s da +12px
  applyClassWhenScrollInto(stage.querySelectorAll('.stage__content .a-headline, .stage__content .a-button'));
  applyClassWhenScrollInto(stage.querySelectorAll('.stage__pause'), 'is-in', '80px 0px');
  // Tile: 1.2s da +30px, ritardi 0 / .2 / .4s (≥1000px) via classi a-delay-*
  applyClassWhenScrollInto(stage.querySelectorAll('.stage__tiles .a-tile'));

  // Pausa / riproduci
  const btn = stage.querySelector('.stage__pause');
  if (btn && video) {
    const sync = () => { btn.dataset.state = video.paused ? 'paused' : 'playing'; btn.setAttribute('aria-label', video.paused ? 'Riproduci video' : 'Metti in pausa il video'); };
    btn.addEventListener('click', () => { if (video.paused) { const p = video.play(); p && p.catch(() => {}); } else video.pause(); });
    video.addEventListener('play', sync); video.addEventListener('pause', sync); sync();
  }

  // Indicatore di scroll: visibile dopo 2000ms se scrollY = 0, nascosto allo scroll, click = scroll di 300px smooth
  const ind = stage.querySelector('.scroll-indicator');
  if (ind) {
    let t = null;
    const show = () => { clearTimeout(t); t = setTimeout(() => ind.classList.add('is-visible'), 2000); };
    const hide = () => { clearTimeout(t); ind.classList.remove('is-visible'); };
    const onScroll = () => { if (window.scrollY > 0) { hide(); window.removeEventListener('scroll', onScroll); } };
    if (window.scrollY === 0) { show(); window.addEventListener('scroll', onScroll, { passive: true }); }
    ind.addEventListener('click', (e) => { e.stopPropagation(); window.scroll({ top: 300, behavior: 'smooth' }); });
  }
}

export function initVisit(section) {
  if (!section) return;
  initVideo(section.querySelector('video'), { lazy: true });
  applyClassWhenScrollInto(section.querySelectorAll('.a-headline'));
}
