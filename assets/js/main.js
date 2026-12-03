// Avvio home Pollesel: apertura newland (preloader), componenti sul modello porsche.com/italy,
// header e footer in stile Vibrolux.
import { initPreloader } from './components/preloader.js';
import { initHeader } from './components/header.js';
import { initStage, initVisit } from './components/stage.js';
import { initCars } from './components/cars.js';
import { initFooter } from './components/footer.js';

document.documentElement.classList.remove('no-js');
initHeader();
initPreloader(document.querySelector('.preloader[data-preloader]'));
initStage(document.querySelector('[data-stage]'));
initCars(document.querySelector('[data-cars]'));
initVisit(document.querySelector('[data-visit]'));
initFooter();
document.body.style.setProperty('--scrollbarWidth', `${window.innerWidth - document.documentElement.clientWidth}px`);
