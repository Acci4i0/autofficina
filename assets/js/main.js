// Avvio home Pollesel: apertura e hero newland, servizi sul modello porsche.com/italy,
// header, "Chi siamo" (Horizon) e footer in stile Vibrolux.
import { initPreloader } from './components/preloader.js';
import { initHeader } from './components/header.js';
import { initVisit } from './components/stage.js';
import { initHero } from './components/hero.js';
import { initHorizon } from './components/horizon.js';
import { initCars } from './components/cars.js';
import { initFooter } from './components/footer.js';

document.documentElement.classList.remove('no-js');
initHeader();
initPreloader(document.querySelector('.preloader[data-preloader]'));
initHero(document.querySelector('[data-hero]'));
initHorizon(document.querySelector('[data-horizon]'));
initCars(document.querySelector('[data-cars]'));
initVisit(document.querySelector('[data-visit]'));
initFooter();
document.body.style.setProperty('--scrollbarWidth', `${window.innerWidth - document.documentElement.clientWidth}px`);
