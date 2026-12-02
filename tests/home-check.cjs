// Verifica home in Playwright (Chrome di sistema, headless) a 1440px e 390px.
// Uso: node tests/home-check.cjs  (con il server su http://127.0.0.1:8417)
const path = require('path');
const { chromium } = require(process.env.PW_PATH || 'playwright');
const OUT = path.join(__dirname, 'output'); require('fs').mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || 'http://127.0.0.1:8417/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);

async function run(name, ctxOpts, fn) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ ...ctxOpts, recordVideo: { dir: path.join(OUT, name), size: ctxOpts.viewport } });
  const page = await ctx.newPage();
  const errors = []; const bad = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  try { await fn(page); } finally {
    log(`[${name}] console:`, errors.length ? errors : 'nessun errore'); log(`[${name}] risposte >=400:`, bad.length ? bad : 'nessuna');
    await ctx.close(); await browser.close();
  }
}

(async () => {
  await run('desktop-1440', { viewport: { width: 1440, height: 900 } }, async (page) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    for (const t of [200, 900, 1500, 2200, 2900]) {
      await sleep(t - (t === 200 ? 0 : [200, 900, 1500, 2200, 2900][[200, 900, 1500, 2200, 2900].indexOf(t) - 1]));
      await page.screenshot({ path: `${OUT}/d-preloader-${t}.png` });
    }
    await sleep(800);
    log('preloader rimosso:', await page.evaluate(() => !document.querySelector('.preloader')));
    log('lenis:', await page.evaluate(() => ({ v: window.lenisVersion, lerp: window.lenis && window.lenis.options.lerp, smoothWheel: window.lenis && window.lenis.options.smoothWheel, syncTouch: window.lenis && window.lenis.options.syncTouch, cls: document.documentElement.className })));
    log('main opacity:', await page.evaluate(() => getComputedStyle(document.querySelector('[data-page]')).opacity));
    log('hero:', await page.evaluate(() => { const r = document.querySelector('[data-reel]'); const m = document.querySelector('.hero__media'); return { reelSrc: r.currentSrc.split('/').pop(), playing: !r.paused && r.currentTime > 0, transform: m.style.transform, h: document.querySelector('.hero').offsetHeight }; }));
    await page.screenshot({ path: `${OUT}/d-hero.png` });
    // hover su "Gommista" (4ª voce)
    const item = page.locator('[data-hero-item]').nth(3);
    await item.hover();
    await sleep(60);
    log('hover gommista @60ms:', await page.evaluate(() => { const L = [...document.querySelectorAll('[data-hero-layer]')]; const v = L[3].querySelector('video'); return { reelHidden: document.querySelector('[data-reel]').hidden, layerHidden: L.map((l) => l.classList.contains('is-hidden')), videoOpacity: getComputedStyle(v).opacity, active: document.querySelectorAll('[data-hero-item]')[3].className }; }));
    await sleep(1300);
    log('hover gommista @1.36s:', await page.evaluate(() => { const v = document.querySelectorAll('[data-hero-layer]')[3].querySelector('video'); const other = document.querySelectorAll('[data-hero-layer]')[0].querySelector('video'); return { opacity: getComputedStyle(v).opacity, playing: !v.paused, t: v.currentTime.toFixed(2), src: v.currentSrc.split('/').pop(), preloadedOther: { src: other.currentSrc.split('/').pop(), preload: other.preload, paused: other.paused } }; }));
    await page.screenshot({ path: `${OUT}/d-hero-hover-gommista.png` });
    // logo dash hover
    await page.locator('.logo').hover();
    await sleep(250); const w250 = await page.evaluate(() => document.querySelector('.logo__ink .logo-dash').getBoundingClientRect().width);
    await sleep(400); const w650 = await page.evaluate(() => document.querySelector('.logo__ink .logo-dash').getBoundingClientRect().width);
    log('trattino logo: 250ms', w250.toFixed(1), 'px, 650ms', w650.toFixed(1), 'px (atteso 14 → 40)');
    await page.screenshot({ path: `${OUT}/d-logo-hover.png`, clip: { x: 0, y: 0, width: 600, height: 60 } });
    // nav roll
    await page.locator('.site-nav a').first().hover(); await sleep(250);
    log('nav roll @250ms:', await page.evaluate(() => getComputedStyle(document.querySelector('.site-nav a > span')).transform));
    await page.mouse.move(700, 450);
    // scroll al contenuto
    for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 120); await sleep(60); }
    await sleep(1200);
    log('dopo scroll:', await page.evaluate(() => ({ y: Math.round(scrollY), bar: document.querySelector('.theme-section__bar').style.transform, header: document.getElementById('header').dataset.color, parallax: document.querySelector('.hero__media').style.transform })));
    await page.locator('.works').scrollIntoViewIfNeeded(); await sleep(1500);
    await page.screenshot({ path: `${OUT}/d-works.png` });
    const card = page.locator('.work-item').nth(1);
    await card.hover(); await sleep(150);
    log('hover card 2 @150ms:', await page.evaluate(() => [...document.querySelectorAll('.work-item')].map((c) => getComputedStyle(c).opacity).join(' ')));
    log('info riga:', await page.evaluate(() => { const i = document.querySelectorAll('.work-item__info')[1]; const r = i.getBoundingClientRect(); return { opacity: getComputedStyle(i).opacity, left: Math.round(r.left), width: Math.round(r.width) }; }));
    await page.screenshot({ path: `${OUT}/d-works-hover.png` });
    await page.locator('[data-feature]').scrollIntoViewIfNeeded(); await sleep(1200);
    await page.locator('.feature__image-link').hover(); await sleep(150);
    log('promo hover:', await page.evaluate(() => ({ group: document.querySelector('[data-feature]').classList.contains('group'), overlay: getComputedStyle(document.querySelector('.effect-image'), '::after').opacity, color: getComputedStyle(document.querySelector('.feature__link')).color })));
    await page.screenshot({ path: `${OUT}/d-promo-hover.png` });
    await page.evaluate(() => window.lenis ? window.lenis.scrollTo('bottom', { immediate: true }) : scrollTo(0, 1e6)); await sleep(1500);
    log('footer:', await page.evaluate(() => { const v = document.querySelector('[data-footer-layer] video'); return { src: v.currentSrc.split('/').pop(), playing: !v.paused, opacity: getComputedStyle(v).opacity, header: document.getElementById('header').dataset.color }; }));
    await page.screenshot({ path: `${OUT}/d-footer.png` });
  });

  await run('mobile-390', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, async (page) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await sleep(900); await page.screenshot({ path: `${OUT}/m-preloader-900.png` });
    await sleep(3000);
    log('m hero:', await page.evaluate(() => { const r = document.querySelector('[data-reel]'); return { reelSrc: r.currentSrc.split('/').pop(), playing: !r.paused, layers: document.querySelectorAll('[data-hero-layer] img[srcset]').length, h: document.querySelector('.hero').offsetHeight, lenis: !!window.lenis && window.lenis.options.syncTouch }; }));
    await page.screenshot({ path: `${OUT}/m-hero.png` });
    await page.locator('[data-burger]').tap(); await sleep(60);
    log('menu @60ms opacity:', await page.evaluate(() => getComputedStyle(document.querySelector('[data-mobile-menu]')).opacity));
    await sleep(200); await page.screenshot({ path: `${OUT}/m-menu.png` });
    log('menu @260ms:', await page.evaluate(() => ({ opacity: getComputedStyle(document.querySelector('[data-mobile-menu]')).opacity, header: document.getElementById('header').dataset.color, burger: getComputedStyle(document.querySelector('.burger span')).transform })));
    await page.locator('[data-burger]').tap(); await sleep(300);
    await page.locator('.works').scrollIntoViewIfNeeded(); await sleep(800);
    await page.screenshot({ path: `${OUT}/m-works.png` });
    log('m griglia colonne:', await page.evaluate(() => getComputedStyle(document.querySelector('.works__grid')).gridTemplateColumns.split(' ').length));
    await page.locator('.site-footer__content').scrollIntoViewIfNeeded(); await sleep(1200);
    await page.screenshot({ path: `${OUT}/m-footer.png` });
  });
})();
