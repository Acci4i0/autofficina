// Porting 1:1 di 67914 k() (preloader canvas della home newland).
// Differenze dichiarate: le due immagini sono il wordmark POLLESEL (sinistra) e "1973" (destra),
// fill rosso brand al posto di #437fd3. Matematica, durate e curve invariate.
import { EASE } from '../core/env.js';

const LOGO_BOX = 107;   // newland: altezza box SVG logo-new/logo-land (269×107 / 270×107)
const GLYPH_H = 76;     // altezza lettere = x-height del wordmark newland (76/107 del box), vedi report
const WORD_RATIO = 508 / 42; // viewBox del wordmark Pollesel ricalcato

function makeYear() {
  // "1973" in Lato 700 su canvas, ritagliato alle lettere (come un'immagine di logo)
  const fs = 400, c = document.createElement('canvas'), x = c.getContext('2d');
  x.font = `700 ${fs}px Lato`;
  const m = x.measureText('1973');
  const w = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
  const h = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
  c.width = w; c.height = h;
  x.font = `700 ${fs}px Lato`; x.fillStyle = '#000'; x.textBaseline = 'alphabetic';
  x.fillText('1973', m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  return c;
}

export function initPreloader(root, onComplete) {
  if (!root || document.documentElement.dataset.homeLoader !== 'on') { root && root.remove(); onComplete && onComplete(); return; }
  const { animate, frame, cancelFrame } = window.Motion;
  const r = root.querySelector('canvas');           // r
  const bg = root.querySelector('.preloader__bg');
  const l = r.getContext('2d');                     // l
  const f = document.createElement('canvas');       // f
  const w = f.getContext('2d');                     // w
  const W = window.innerWidth, H = window.innerHeight, dpr = window.devicePixelRatio;
  const h = 0.3;                                     // h
  const m = (W / 1440) * (W > 760 ? h : 1);          // m
  let d = 120 * m;                                   // d
  let u = 15 * m;                                    // u
  let iLoaded = false, aLoaded = false, started = false; // i, a, g
  r.width = W * dpr; r.height = H * dpr; r.style.width = W + 'px'; r.style.height = H + 'px'; l.scale(dpr, dpr);
  f.width = W * dpr; f.height = H * dpr; f.style.width = W + 'px'; f.style.height = H + 'px'; w.scale(dpr, dpr);

  const o = new Image();   // o (logo-new → wordmark)
  let c = null;            // c (logo-land → "1973")
  // Adattamento: il wordmark POLLESEL è ~12:1, molto più largo di "new" (269:107). Su schermi stretti
  // l'altezza delle lettere è limitata perché il wordmark stia nella metà sinistra (margine = wrapper 16px).
  const maxGh = (W / 2 - d / 2 - 3 * m - 16) / WORD_RATIO;
  const gh = Math.min(GLYPH_H * m, maxGh), gy = H / 2 - gh / 2;

  const draw = () => {     // N.N(() => {...}) — useAnimationFrame
    if (!(iLoaded && aLoaded)) return;
    w.clearRect(0, 0, W, H); l.clearRect(0, 0, W, H);
    const ow = gh * WORD_RATIO;
    w.drawImage(o, W / 2 - ow - d / 2 - 3 * m, gy, ow, gh);
    w.fillStyle = 'black';
    w.rect(W / 2 - d / 2, H / 2 - u / 2, d, u); // nessun beginPath, come in newland
    w.fill();
    const cw = gh * (c.width / c.height);
    w.drawImage(c, W / 2 + d / 2 + 12 * m, gy, cw, gh);
    l.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--preloader-fill').trim() || '#010205';
    l.fillRect(0, 0, W, H);
    l.globalCompositeOperation = 'destination-out';
    l.drawImage(f, 0, 0, W, H);
    l.globalCompositeOperation = 'source-over';
  };
  frame.update(draw, true);

  const x = async () => {  // x()
    if (!(iLoaded && aLoaded) || started) return;
    started = true; bg && bg.remove();              // p(!0) → il div bg-blue sparisce
    await animate(120 * m, W, { duration: 1.2, delay: 0.5, ease: EASE.quart, onUpdate: (e) => { d = e; } });
    await animate(15 * m, H, { duration: 1.2, ease: EASE.quart, onUpdate: (e) => { u = e; } });
    cancelFrame(draw);
    root.remove();
    onComplete && onComplete();
  };

  o.onload = () => { iLoaded = true; x(); };
  o.src = root.dataset.logo;
  (document.fonts ? document.fonts.load('700 100px Lato') : Promise.resolve()).then(() => {
    c = makeYear(); aLoaded = true; x();
  });
}
