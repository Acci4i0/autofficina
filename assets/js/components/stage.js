// Video del reel (sorgente per breakpoint, caricamento pigro) + fascia contatti con lo stesso video (ShopFeed banner).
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

export function initVisit(section) {
  if (!section) return;
  initVideo(section.querySelector('video'), { lazy: true });
  applyClassWhenScrollInto(section.querySelectorAll('.a-headline'));
}
