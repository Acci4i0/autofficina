// Porting di 8742 + 35665 (griglia "Latest Works" → auto in vendita), 78896 (articolo in evidenza → promo),
// 67914 x()/h() (footer con video sticky + form newsletter → richiesta di richiamata).
import { canHover } from '../core/env.js';
import { MediaLayer, fadeImage } from './video.js';

export function initWorkGrid(grid) {
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.work-item')];
  let d = null; // id in hover
  const render = () => cards.forEach((c, i) => {
    const isHovered = d === null ? undefined : d === i;
    c.classList.toggle('is-dimmed', isHovered === false); // opacity-10, 100ms ease-out
  });
  cards.forEach((c, i) => {
    c.querySelectorAll('img.fade-img').forEach(fadeImage);
    c.addEventListener('mouseenter', () => { if (canHover()) { d = i; render(); } });
  });
  grid.addEventListener('mouseleave', () => { if (canHover()) { d = null; render(); } });
}

export function initFeature(section) {
  if (!section) return;
  section.querySelectorAll('img.fade-img').forEach(fadeImage);
  // 78896: lo stato hover (m) aggiunge la classe "group" alla sezione da entrambi i link
  section.querySelectorAll('[data-feature-link]').forEach((a) => {
    a.addEventListener('mouseenter', () => section.classList.add('group'));
    a.addEventListener('mouseleave', () => section.classList.remove('group'));
  });
}

export function initFooter(footer) {
  if (!footer) return;
  const el = footer.querySelector('[data-footer-layer]');
  // x(): d.A { active: true, mobileRes: "low", warmupRootMargin: "3200px 0px", warmupPreloadMode: "auto" }
  if (el) new MediaLayer(el, { active: true, mobileRes: 'low', warmupRootMargin: '3200px 0px', warmupPreloadMode: 'auto', isHover: canHover() });

}

// h(): form newsletter → "Ti richiamiamo" (footer e menu mobile). Nessun backend: apre una mail precompilata (report, decisione 5).
export function initCallbackForms() {
  document.querySelectorAll('[data-callback]').forEach((form) => {
  const msg = form.parentElement.querySelector('[data-callback-msg]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    const tel = form.querySelector('input').value.trim();
    btn.disabled = true; msg.textContent = '';
    const body = encodeURIComponent(`Richiesta di richiamata al numero: ${tel}`);
    window.location.href = `mailto:info@pollesel.it?subject=${encodeURIComponent('Richiesta di richiamata dal sito')}&body=${body}`;
    msg.textContent = 'Grazie! Ti richiamiamo al più presto.';
    msg.hidden = false;
    form.reset();
    btn.disabled = false;
  });
  });
}
