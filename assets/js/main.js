// Avvio pagina. Ordine come il layout newland (67914 I()): Lenis root → header → pagina → footer.
import { initLenis } from './core/lenis.js';
import { pageEnter, loadingCursor, scrollReset, scrollbarVar } from './core/page.js';
import { initPreloader } from './components/preloader.js';
import { initHeader, initThemeSection } from './components/header.js';
import { initHero } from './components/hero.js';
import { initWorkGrid, initFeature, initFooter, initCallbackForms } from './components/sections.js';

document.documentElement.classList.remove('no-js');

initLenis();
scrollbarVar();
scrollReset();
loadingCursor();
initHeader();
initPreloader(document.querySelector('.preloader[data-preloader]'));
pageEnter();
initHero(document.querySelector('[data-hero]'));
document.querySelectorAll('.theme-section').forEach(initThemeSection);
initWorkGrid(document.querySelector('[data-work-grid]'));
document.querySelectorAll('[data-feature]').forEach(initFeature);
initFooter(document.querySelector('.site-footer'));
initCallbackForms();
