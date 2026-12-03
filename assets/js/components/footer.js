// Footer in stile Vibrolux (layout-*.js: Footer, 844-*.js moduli 682 e 6315).
// 1) Colonne: from { y: 40, autoAlpha: 0 }, 0.75s power4.out, delay 0.2, stagger 0.1, quando il footer entra ("top bottom"), una volta.
// 2) Logo: timeline in pausa, avanzamento legato allo scroll da "top bottom" a fine pagina, scrub 1.5s.
//    Vibrolux: cerchio scale 0→1 0.35s back.out(1.7) a 0 · lettere y 44→0, 0.3s power3.out, stagger data-i × 0.012, a 0.35.
//    Pollesel: il trattino prende il posto del cerchio, le lettere di POLLESEL e le cifre di 1973 salgono come le lettere Vibrolux.
import { isReduced } from '../core/env.js';

const power4out = (t) => 1 - Math.pow(1 - t, 4);
const power3out = (t) => 1 - Math.pow(1 - t, 3);
const backOut = (p) => (t) => { const u = t - 1; return u * u * ((p + 1) * u + p) + 1; };
const clamp01 = (v) => Math.min(1, Math.max(0, v));

function revealColumns(footer) {
  const cols = [...footer.querySelectorAll('[data-reveal]')];
  if (!cols.length) return;
  if (isReduced() || !window.Motion) return;
  cols.forEach((c) => { c.style.opacity = '0'; c.style.visibility = 'hidden'; c.style.transform = 'translateY(40px)'; });
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    cols.forEach((c, i) => {
      setTimeout(() => { c.style.visibility = 'visible'; }, (0.2 + i * 0.1) * 1000);
      window.Motion.animate(c, { opacity: [0, 1], y: [40, 0] }, { duration: 0.75, ease: power4out, delay: 0.2 + i * 0.1 })
        .then(() => { c.style.removeProperty('transform'); c.style.removeProperty('opacity'); });
    });
  }, { rootMargin: '0px 0px 0px 0px', threshold: 0 });
  io.observe(footer.querySelector('.site-footer__inner') || footer);
}

function scrubLogo(footer) {
  const svg = footer.querySelector('.f-logo svg');
  if (!svg) return;
  const dash = svg.querySelector('[data-dash]');
  const letters = [...svg.querySelectorAll('[data-letter]')];
  const total = Math.max(0.35, ...letters.map((l) => 0.35 + Number(l.dataset.i) * 0.012 + 0.3));
  // Le cifre hanno già un transform SVG (translate + scale): le avvolgo in un <g> che si sposta
  letters.forEach((l) => {
    if (!l.getAttribute('transform')) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('data-letter', ''); g.dataset.i = l.dataset.i;
    l.removeAttribute('data-letter'); l.parentNode.insertBefore(g, l); g.appendChild(l);
  });
  const items = [...svg.querySelectorAll('[data-letter]')];
  const draw = (time) => {
    if (dash) dash.style.transform = `scale(${backOut(1.7)(clamp01(time / 0.35))})`;
    items.forEach((l) => {
      const start = 0.35 + Number(l.dataset.i) * 0.012;
      const p = power3out(clamp01((time - start) / 0.3));
      l.style.transform = `translateY(${(1 - p) * 44}px)`;
    });
  };
  if (isReduced()) { draw(total); return; }
  // scrollTrigger: start "top bottom", end "max"; scrub 1.5 = il cursore raggiunge la posizione dello scroll in ~1.5s
  let shown = 0, raf = null, last = performance.now();
  const target = () => {
    const top = svg.getBoundingClientRect().top + window.scrollY;
    const start = top - window.innerHeight;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    return end > start ? clamp01((window.scrollY - start) / (end - start)) : 1;
  };
  const tick = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const goal = target();
    shown += (goal - shown) * (1 - Math.exp(-dt / (1.5 / 3)));
    if (Math.abs(goal - shown) < 0.0005) shown = goal;
    draw(shown * total);
    raf = Math.abs(goal - shown) > 0 ? requestAnimationFrame(tick) : null;
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  draw(0); kick();
}

// FooterAnchor di Vibrolux: un link con `confirm` vuole due tocchi; il primo cambia solo l'etichetta
// ("Apri posizione ↗"), così un tocco per sbaglio non porta fuori su Maps. Si disarma toccando altrove o dopo 4s.
function confirmLinks(footer) {
  footer.querySelectorAll('a[data-confirm]').forEach((a) => {
    const label = a.querySelector('span:last-child');
    const text = label.textContent;
    let armed = false, t = null;
    label.setAttribute('aria-live', 'polite');
    const set = (v) => {
      armed = v; clearTimeout(t);
      label.textContent = v ? `${a.dataset.confirm} ↗` : text;
      if (v) t = setTimeout(() => set(false), 4000);
    };
    a.addEventListener('click', (e) => { if (!armed) { e.preventDefault(); set(true); } else set(false); });
    document.addEventListener('pointerdown', (e) => { if (armed && !a.contains(e.target)) set(false); });
  });
}

export function initFooter() {
  const footer = document.querySelector('.site-footer');
  if (!footer) return;
  revealColumns(footer);
  confirmLinks(footer);
  scrubLogo(footer);
}
