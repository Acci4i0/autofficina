// "Chi siamo" sul modello di Vibrolux /azienda/, sezione "In numeri":
// components/sections/Horizon.tsx (shader WebGL2) + components/sections/Stats.tsx (reveal), valori da config/animations.ts.
// Horizon: il nero sale dal basso con il bordo illuminato come un pezzo lucidato, bianco al centro e acciaio ai lati;
// la curva si appiattisce salendo, poi il nero riempie lo schermo e contiene la sezione; in uscita si stacca dall'alto.
// Il canvas è sticky e viene ridisegnato solo quando lo scroll lo sposta. Senza WebGL2: fascia nera e luce ferma (CSS).
import { isReduced } from '../core/env.js';

const C = { reach: 0.6, radiusStart: 1.6, radiusEnd: 20, flatten: 2 };          // ANIM.horizon
const STATS = { contentDelay: 0.3, statsDelay: 0.1, statsStagger: 0.25 };       // ANIM.stats
const REVEAL = { y: 40, duration: 0.75 };                                        // ANIM.reveal (power4.out, "top bottom")
const SETUP_DELAY = 500;                                                         // ANIM.revealSetupDelay
const power4out = (t) => 1 - Math.pow(1 - t, 4);

const VERT = `#version 300 es
layout(location = 0) in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

// Shader di Vibrolux, invariato
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTop;
uniform float uBot;
uniform float uRTop;
uniform float uRBot;
uniform float uReach;
uniform vec3 uDark;
uniform vec3 uSurface;
uniform vec3 uSteel;
uniform vec3 uGraphite;
uniform vec3 uBrand;
out vec4 outColor;

vec3 ramp(float t) {
  vec3 c = mix(vec3(1.0), uSurface, smoothstep(0.0, 0.2, t));
  c = mix(c, uSteel, smoothstep(0.15, 0.55, t));
  return mix(c, mix(uSteel, uBrand, 0.35), smoothstep(0.5, 0.9, t));
}

void main() {
  float W = uRes.x / uDpr;
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  float dTop = length(p - vec2(0.5 * W, uTop + uRTop)) - uRTop;
  float dBot = length(p - vec2(0.5 * W, uBot - uRBot)) - uRBot;
  float d = max(dTop, dBot);
  float u = (p.x - 0.5 * W) / (0.5 * W);
  float sun = exp(-u * u * 1.2);

  float t = max(d, 0.0) / (uReach * mix(0.55, 1.0, sun)) + (1.0 - sun) * 0.15;
  float ga = (1.0 - smoothstep(0.25, 0.9, t)) * mix(0.7, 1.0, sun);
  vec3 sky = ramp(t) * ga;

  float haze = exp(min(d, 0.0) / 30.0) * mix(0.12, 0.25, sun);
  vec3 dark = mix(uDark, uGraphite, haze);
  float cov = clamp(0.5 - d, 0.0, 1.0);

  vec3 col = sky * (1.0 - cov) + dark * cov;
  float a = ga * (1.0 - cov) + cov;
  float rim = exp(-abs(d) / 0.7) * mix(0.75, 1.0, sun);
  col = mix(uSteel, vec3(1.0), sun) * rim + col * (1.0 - rim);
  a = rim + a * (1.0 - rim);
  outColor = vec4(col, a);
}`;

/** un token della palette ('--c-dark') come [r, g, b] in 0…1, oppure `fallback` */
function tokenRgb(name, fallback) {
  const m = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    .match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  return m ? m.slice(1).map((h) => parseInt(h, 16) / 255) : fallback;
}

function program(gl) {
  const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

function startGL(el, reduced) {
  const cv = el.querySelector('.horizon__canvas');
  const sky = el.querySelector('.horizon__sky');
  const body = el.querySelector('.horizon__body');
  const gl = cv && cv.getContext('webgl2', { antialias: false, premultipliedAlpha: true, alpha: true });
  if (!gl) return;
  const prog = program(gl);
  if (!prog) return;
  el.dataset.gl = 'on';
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const U = { res: u('uRes'), dpr: u('uDpr'), top: u('uTop'), bot: u('uBot'), rTop: u('uRTop'), rBot: u('uRBot'), reach: u('uReach') };
  // Pollesel: il nero Porsche, i grigi del footer, l'ambra d'accento al posto del blu Vibrolux
  gl.uniform3fv(u('uDark'), tokenRgb('--c-dark', [0.004, 0.008, 0.02]));
  gl.uniform3fv(u('uSurface'), tokenRgb('--c-surface', [0.93, 0.94, 0.95]));
  gl.uniform3fv(u('uSteel'), [0.725, 0.745, 0.776]);   // #b9bec6
  gl.uniform3fv(u('uGraphite'), [0.369, 0.396, 0.439]); // #5e6570
  gl.uniform3fv(u('uBrand'), tokenRgb('--c-accent', [0.95, 0.64, 0.24]));

  let dpr = 1, last = '';
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const radius = (screenY, W, vh) => {
    const q = reduced ? 1 : clamp01((vh - screenY) / vh);
    return W * (C.radiusStart + (C.radiusEnd - C.radiusStart) * q ** C.flatten);
  };
  const draw = (force = false) => {
    const vh = window.innerHeight;
    const r = el.getBoundingClientRect();
    const c = cv.getBoundingClientRect();
    const W = c.width;
    const top = r.top + sky.offsetHeight;
    const bot = r.top + body.offsetTop + body.offsetHeight;
    const key = `${top}|${bot}|${W}|${c.top}`;
    if (!force && key === last) return;
    last = key;
    gl.uniform2f(U.res, cv.width, cv.height);
    gl.uniform1f(U.dpr, dpr);
    gl.uniform1f(U.top, top - c.top);
    gl.uniform1f(U.bot, bot - c.top);
    gl.uniform1f(U.rTop, radius(top, W, vh));
    gl.uniform1f(U.rBot, radius(bot, W, vh));
    gl.uniform1f(U.reach, sky.offsetHeight * C.reach);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const resize = () => {
    const W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(4e6 / (W * H)));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
    draw(true);
  };
  resize();
  new ResizeObserver(resize).observe(cv);
  // segue lo scroll solo mentre la sezione è sullo schermo (gsap.ticker → requestAnimationFrame)
  let raf = null;
  const tick = () => { draw(); raf = requestAnimationFrame(tick); };
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !raf) raf = requestAnimationFrame(tick);
    else if (!en.isIntersecting && raf) { cancelAnimationFrame(raf); raf = null; }
  }).observe(el);
}

// reveal / revealStagger di Vibrolux: from { y: 40, autoAlpha: 0 }, 0.75s power4.out, ScrollTrigger "top bottom", once
function reveal(els, trigger, { delay = 0, stagger = 0 } = {}) {
  if (!els.length || !window.Motion) return;
  els.forEach((e) => { e.style.opacity = '0'; e.style.visibility = 'hidden'; e.style.transform = `translateY(${REVEAL.y}px)`; });
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    els.forEach((el, i) => {
      const d = delay + i * stagger;
      setTimeout(() => { el.style.visibility = 'visible'; }, d * 1000);
      window.Motion.animate(el, { opacity: [0, 1], y: [REVEAL.y, 0] }, { duration: REVEAL.duration, ease: power4out, delay: d })
        .then(() => { el.style.removeProperty('transform'); el.style.removeProperty('opacity'); el.style.removeProperty('visibility'); });
    });
  }, { threshold: 0 });
  io.observe(trigger);
}

export function initHorizon(el) {
  if (!el) return;
  startGL(el, isReduced());
  const stats = el.querySelector('[data-hz-stats]');
  if (!stats || isReduced()) return;
  const eyebrow = stats.querySelector('.hz-stats__eyebrow');
  // su telefono la colonna è display: contents (nessun riquadro da osservare né da spostare): si anima il testo
  const colEl = stats.querySelector('.hz-stats__col');
  const col = getComputedStyle(colEl).display === 'contents' ? stats.querySelector('.hz-stats__content') : colEl;
  const list = stats.querySelector('[data-hz-list]');
  // i reveal vengono agganciati 500ms dopo il montaggio, come in Vibrolux; nel frattempo restano nascosti
  [eyebrow, col, ...list.children].forEach((e) => { e.style.visibility = 'hidden'; });
  setTimeout(() => {
    reveal([eyebrow], eyebrow);
    reveal([...list.children], list, { delay: STATS.statsDelay, stagger: STATS.statsStagger });
    reveal([col], col, { delay: STATS.contentDelay });
  }, SETUP_DELAY);
}
