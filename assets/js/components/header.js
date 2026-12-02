// Porting di 67914 j()/f() (header + menu) e 52628 (barra sticky + colore header per sezione).
// headerColor "blue" di newland = data-color="brand"; "white" = data-color="white".
import { onScroll } from '../core/lenis.js';

let headerColor = 'brand'; // 40023: default di contesto "blue"
let menuOpen = false;
let bar, burger, menu;

function paint() {
  if (!bar) return;
  bar.dataset.color = menuOpen || headerColor === 'white' ? 'white' : 'brand';
  bar.classList.toggle('is-menu-open', menuOpen);
}
export function setHeaderColor(c) { if (c !== headerColor) { headerColor = c; paint(); } }

export function initHeader() {
  bar = document.getElementById('header');
  burger = document.querySelector('[data-burger]');
  menu = document.querySelector('[data-mobile-menu]');
  const close = () => { menuOpen = false; render(); };
  const render = () => {
    paint();
    burger && burger.classList.toggle('is-active', menuOpen);
    burger && burger.setAttribute('aria-expanded', String(menuOpen));
    if (menu) {
      menu.classList.toggle('is-open', menuOpen);
      menu.setAttribute('aria-hidden', String(!menuOpen));
      if (menuOpen) menu.scrollTop = 0; // f(): scrollTop = 0 all'apertura
    }
  };
  burger && burger.addEventListener('click', () => { menuOpen = !menuOpen; render(); });
  // j(): onMouseEnter sulle voci di nav desktop chiude il menu
  document.querySelectorAll('.site-nav a').forEach((a) => a.addEventListener('mouseenter', close));
  // f(): pulsante Close (desktop) chiude anche in mouseenter
  const closeBtn = document.querySelector('[data-menu-close]');
  closeBtn && closeBtn.addEventListener('click', close);
  closeBtn && closeBtn.parentElement.addEventListener('mouseenter', close);
  // f(): chiusura al cambio pagina → con pagine statiche: al click di un link nel menu
  menu && menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
  render();
}

// 52628: sezione con sfondo; la barra sticky alta quanto l'header entra negli ultimi 40px prima della sezione
export function initThemeSection(section) {
  if (!section) return;
  const t = section.dataset.background || 'white';
  const sticky = section.querySelector('.theme-section__sticky');
  const u = section.querySelector('.theme-section__bar');
  let top = 0;
  setHeaderColor(t === 'white' ? 'brand' : 'white');
  const measure = () => {
    top = section.getBoundingClientRect().top + window.scrollY;      // f.current = 59195(o.current)
    const head = document.getElementById('header');
    if (head && sticky) sticky.style.height = head.offsetHeight + 'px';
  };
  window.addEventListener('resize', measure);
  measure();
  const onLenis = ({ scroll: l }) => {
    if (u) {
      if (l < top - 40) u.style.transform = 'translateY(-40px)';
      else if (l > top - 40 && l && l < top) u.style.transform = `translateY(${l - top}px)`;
      else if (l > top) u.style.transform = 'translateY(0px)';
    }
    if (l > section.offsetHeight + top) setHeaderColor('brand');
    else setHeaderColor(t === 'white' ? 'brand' : 'white');
  };
  onScroll(onLenis);
  onLenis({ scroll: window.scrollY });
}

