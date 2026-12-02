// Porting di 57758 (elemento <video> nativo) + 92112 (poster + video con fade).
// I nomi delle variabili di newland sono riportati nei commenti per il confronto riga per riga.
import { isReduced } from '../core/env.js';

const RETRY_MS = [100, 250, 500, 1e3, 1500, 2500]; // 57758
const RETRY_INTERVAL = 750;                         // 57758
const RETRY_MAX = 12e3;                             // 57758
const READY_FALLBACK_MS = 1200;                     // 92112

function setMuted(v, muted) { // 57758 s()
  v.defaultMuted = muted; v.muted = muted; v.playsInline = true;
  v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
}
function tryPlay(v) { // 57758 i()
  const p = v && v.play();
  if (p) p.catch((e) => { if (e.name !== 'AbortError' && e.name !== 'NotAllowedError') console.warn('[video] Playback failed', e); });
}

/**
 * NativeVideo — 57758 "C".
 * opts: { el, high, low, res, poster, muted=true, loop=true, autoPlay=true, paused=false,
 *         toInitialize=true, forcePreload=false, preloadMode, onReady }
 */
export class NativeVideo {
  constructor(opts) {
    this.o = { muted: true, loop: true, autoPlay: true, paused: false, toInitialize: true, forcePreload: false, ...opts };
    this.v = opts.el || document.createElement('video');
    this.inView = false;   // P
    this.readyFired = false; // T
    this.timers = [];
    setMuted(this.v, this.o.muted);
    this.v.loop = this.o.loop;
    if (this.o.poster) this.v.poster = this.o.poster;
    const fire = () => { if (!this.readyFired) { this.readyFired = true; this.o.onReady && this.o.onReady(); } }; // D
    const firePlay = () => { fire(); this.play(); }; // Z
    this.v.addEventListener('loadedmetadata', () => this.play()); // onLoadedMetadata: H
    this.v.addEventListener('loadeddata', firePlay);              // onLoadedData: Z
    this.v.addEventListener('canplay', firePlay);                 // onCanPlay: Z
    this.v.addEventListener('playing', fire);                     // onPlaying: D
    // 57758: IntersectionObserver rootMargin "1000px 0px"
    this.io = new IntersectionObserver(([e]) => { if (e) { this.inView = e.isIntersecting; this.update(); } }, { rootMargin: '1000px 0px', threshold: 0 });
    this.io.observe(this.v);
    this.update();
  }
  set(partial) { Object.assign(this.o, partial); this.update(); }
  get url() { // V
    const { res, high, low } = this.o;
    if (res === 'high') return high || low;
    if (res === 'low') return low || high;
    return high || low;
  }
  get preloadOn() { return this.o.preloadMode !== undefined && this.o.preloadMode !== 'none'; } // I
  get initialized() { return this.o.toInitialize && (this.o.forcePreload || this.preloadOn || this.inView); } // _
  get shouldPlay() { // O
    const { autoPlay, paused, forcePreload } = this.o;
    return autoPlay && this.initialized && (this.inView || forcePreload) && !paused && !isReduced();
  }
  play() { if (this.shouldPlay) { setMuted(this.v, this.o.muted); tryPlay(this.v); } } // H
  update() {
    const v = this.v; const init = this.initialized;
    if (this.o.poster && v.getAttribute('poster') !== this.o.poster) v.poster = this.o.poster;
    v.preload = this.o.forcePreload ? 'auto' : (this.o.preloadMode || (init ? 'metadata' : 'none'));
    v.autoplay = this.o.autoPlay && init && !this.o.paused && !isReduced(); // F
    const src = init ? this.url : undefined; // B
    if (src && v.getAttribute('src') !== src) { this.readyFired = false; v.src = src; v.load(); }
    // 57758: pausa se "paused", altrimenti H() se in vista
    const playing = v.currentTime > 0 && !v.paused && !v.ended && v.readyState > v.HAVE_CURRENT_DATA;
    if (this.o.paused || isReduced()) { if (playing) v.pause(); }
    else if (this.inView || this.o.forcePreload) { if (init) this.play(); }
    else if (playing) v.pause();
    this.armRetries();
  }
  armRetries() { // 57758: retry di autoplay finché O è vero
    this.clearRetries();
    if (!this.shouldPlay) return;
    const H = () => this.play();
    H();
    this.timers = RETRY_MS.map((ms) => setTimeout(H, ms));
    const t0 = Date.now();
    this.interval = setInterval(() => {
      if (!this.v.paused || Date.now() - t0 > RETRY_MAX) { clearInterval(this.interval); return; }
      H();
    }, RETRY_INTERVAL);
    this.onVis = () => { if (document.visibilityState === 'visible') H(); };
    this.onShow = () => { H(); setTimeout(H, 250); setTimeout(H, 1e3); };
    window.addEventListener('pageshow', this.onShow);
    window.addEventListener('focus', H);
    window.addEventListener('pointerdown', H, { once: true, passive: true });
    window.addEventListener('touchstart', H, { once: true, passive: true });
    document.addEventListener('visibilitychange', this.onVis);
    this.H = H;
  }
  clearRetries() {
    this.timers.forEach(clearTimeout); this.timers = []; clearInterval(this.interval);
    if (this.H) {
      window.removeEventListener('pageshow', this.onShow); window.removeEventListener('focus', this.H);
      window.removeEventListener('pointerdown', this.H); window.removeEventListener('touchstart', this.H);
      document.removeEventListener('visibilitychange', this.onVis); this.H = null;
    }
  }
}

/** Immagine con fade di caricamento (react-datocms Image, fadeInDuration 500ms). */
export function fadeImage(img) {
  if (!img) return;
  if (isReduced()) { img.classList.add('is-loaded'); return; }
  const done = () => img.classList.add('is-loaded');
  if (img.complete && img.naturalWidth) done(); else img.addEventListener('load', done, { once: true });
}

/**
 * MediaLayer — 92112 "E": poster (z-1) + video (z-2, opacity 150ms quando pronto).
 * root: elemento .media-layer con dentro img.media-layer__poster e video.media-layer__video
 * props: { active, preloadPlayback, playPreloaded, forcePreload, res, mobileRes, warmupRootMargin, warmupPreloadMode, isHover }
 */
export class MediaLayer {
  constructor(root, props = {}) {
    this.root = root;
    this.p = { active: false, preloadPlayback: false, playPreloaded: false, forcePreload: false, warmupPreloadMode: 'metadata', ...props };
    this.poster = root.querySelector('.media-layer__poster');
    this.videoEl = root.querySelector('.media-layer__video');
    if (this.poster && this.poster.dataset.srcset && !this.poster.srcset) this.poster.srcset = this.poster.dataset.srcset; // render solo se k || r
    fadeImage(this.poster);
    this.wasActive = false; // _
    this.ready = false;     // W
    this.warm = false;      // R
    if (!this.videoEl) return;
    const d = this.videoEl.dataset;
    this.video = new NativeVideo({
      el: this.videoEl, high: d.high, low: d.low, poster: d.poster,
      toInitialize: false, autoPlay: false, paused: true,
      onReady: () => { this.ready = true; this.render(); }, // eu → H(!0)
    });
    // 92112: warm-up con IntersectionObserver su warmupRootMargin (solo dispositivi con hover)
    if (this.p.warmupRootMargin) {
      const io = new IntersectionObserver(([e]) => {
        if (e && e.isIntersecting) { this.warm = true; io.disconnect(); this.render(); }
      }, { rootMargin: this.p.warmupRootMargin, threshold: 0 });
      io.observe(root);
    }
    this.render();
  }
  set(partial) { Object.assign(this.p, partial); this.render(); }
  render() {
    if (!this.video) return;
    const p = this.p;
    if (p.active && !this.wasActive) this.wasActive = true;
    const es = !!(p.isHover && p.warmupRootMargin && this.warm);       // es
    const ev = !!(p.playPreloaded && p.preloadPlayback && this.ready); // ev
    const res = !p.isHover && p.mobileRes ? p.mobileRes : p.res;       // B
    this.video.set({
      res,
      toInitialize: p.forcePreload || this.wasActive || p.preloadPlayback || es, // eh (U falso: nessuna risoluzione remota)
      autoPlay: p.forcePreload || p.active || ev,                                 // ef
      paused: !p.active && !ev,                                                   // ew
      forcePreload: p.forcePreload,
      preloadMode: p.preloadPlayback ? 'auto' : es ? p.warmupPreloadMode : undefined,
    });
    // 92112: fallback "pronto" dopo 1200ms se attivo
    clearTimeout(this.readyTimer);
    if (p.active && !this.ready) this.readyTimer = setTimeout(() => { this.ready = true; this.render(); }, READY_FALLBACK_MS);
    this.videoEl.classList.toggle('is-visible', (p.active || ev) && this.ready && !isReduced()); // em
  }
}
