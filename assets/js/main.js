// Avvio home Pollesel: apertura newland (preloader) + componenti sul modello porsche.com/italy.
import { initPreloader } from './components/preloader.js';
import { initHeader } from './components/header.js';
import { initStage, initVisit } from './components/stage.js';
import { initCars } from './components/cars.js';
import { applyClassWhenScrollInto } from './core/reveal.js';

document.documentElement.classList.remove('no-js');
initHeader();
initPreloader(document.querySelector('.preloader[data-preloader]'));
initStage(document.querySelector('[data-stage]'));
// Servizi (Teaser): ogni fila entra quando arriva in vista, tile con ritardi 0 / .2 / .4s
applyClassWhenScrollInto(document.querySelectorAll('.services__heading.a-headline, .services .a-tile'));
initCars(document.querySelector('[data-cars]'));
initVisit(document.querySelector('[data-visit]'));
document.body.style.setProperty('--scrollbarWidth', `${window.innerWidth - document.documentElement.clientWidth}px`);
