// Verifica home (reference porsche.com/italy + apertura newland) in Playwright, Chrome di sistema.
// Uso: BASE=http://127.0.0.1:8417/ PW_PATH=<percorso playwright> node tests/home-check.cjs
const path = require('path');
const { chromium } = require(process.env.PW_PATH || 'playwright');
const OUT = path.join(__dirname, 'output'); require('fs').mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || 'http://127.0.0.1:8417/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);
async function run(name, opts, fn) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext(opts); const page = await ctx.newPage();
  const errors = [], bad = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  try { await fn(page); } finally { log(`[${name}] console:`, errors.length ? errors : 'ok'); log(`[${name}] >=400:`, bad.length ? bad : 'nessuna'); await browser.close(); }
}
const anim = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); const cs = getComputedStyle(e); return { cls: e.className, opacity: (+cs.opacity).toFixed(2), transform: cs.transform, anim: cs.animationName + ' ' + cs.animationDuration + ' ' + cs.animationDelay + ' ' + cs.animationTimingFunction }; }, sel);
(async () => {
  await run('desktop-1440', { viewport: { width: 1440, height: 900 } }, async (page) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await sleep(700); await page.screenshot({ path: `${OUT}/d-preloader.png` });
    await sleep(3200);
    log('preloader rimosso:', await page.evaluate(() => !document.querySelector('.preloader')));
    log('titolo stage:', await anim(page, '.stage__headline'));
    log('cta stage:', await anim(page, '.stage__ctas'));
    log('video stage:', await page.evaluate(() => { const v = document.querySelector('.stage video'); return { src: v.currentSrc.split('/').pop(), playing: !v.paused && v.currentTime > 0 }; }));
    log('scroll indicator:', await page.evaluate(() => document.querySelector('.scroll-indicator').className));
    await page.screenshot({ path: `${OUT}/d-stage.png` });
    await page.mouse.wheel(0, 700); await sleep(1800);
    log('tile stage:', await page.evaluate(() => [...document.querySelectorAll('.stage__tiles .tile')].map((t) => getComputedStyle(t).animationDelay + ' ' + (+getComputedStyle(t).opacity).toFixed(2)).join(' | ')));
    await page.screenshot({ path: `${OUT}/d-tiles.png` });
    await page.locator('#chi-siamo').scrollIntoViewIfNeeded(); await sleep(800); await page.screenshot({ path: `${OUT}/d-about.png` });
    await page.locator('#servizi').scrollIntoViewIfNeeded(); await sleep(300);
    log('servizi @300ms:', await page.evaluate(() => [...document.querySelectorAll('.services .tile')].slice(0, 3).map((t) => (+getComputedStyle(t).opacity).toFixed(2)).join(' ')));
    await sleep(1800); await page.screenshot({ path: `${OUT}/d-services.png` });
    await page.locator('.services .tile').first().hover(); await sleep(300);
    log('zoom tile hover:', await page.evaluate(() => getComputedStyle(document.querySelector('.services .tile__img')).transform));
    await page.locator('#auto').scrollIntoViewIfNeeded(); await page.mouse.wheel(0, 300); await sleep(1500);
    log('auto sezione:', await page.evaluate(() => ({ dark: document.querySelector('.cars').classList.contains('is-dark'), bg: getComputedStyle(document.querySelector('.cars')).backgroundColor })));
    const t0 = page.locator('.cars__wrap .car').first(); await t0.hover(); await sleep(700);
    log('larghezze hover:', await page.evaluate(() => [...document.querySelectorAll('.cars__wrap .car')].slice(0, 2).map((c) => Math.round(c.getBoundingClientRect().width)).join(' / ')));
    log('cta hover:', await page.evaluate(() => getComputedStyle(document.querySelector('.cars__wrap .car .car__cta')).opacity));
    await page.screenshot({ path: `${OUT}/d-cars-hover.png` });
    await page.locator('#contatti').scrollIntoViewIfNeeded(); await sleep(2000);
    log('video contatti:', await page.evaluate(() => { const v = document.querySelector('.visit video'); return { src: v.currentSrc.split('/').pop(), playing: !v.paused }; }));
    await page.screenshot({ path: `${OUT}/d-visit.png` });
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await sleep(500); await page.screenshot({ path: `${OUT}/d-footer.png` });
  });
  await run('mobile-390', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, async (page) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await sleep(900); await page.screenshot({ path: `${OUT}/m-preloader.png` });
    await sleep(3200);
    log('m video:', await page.evaluate(() => { const v = document.querySelector('.stage video'); return { src: v.currentSrc.split('/').pop(), playing: !v.paused }; }));
    await page.screenshot({ path: `${OUT}/m-stage.png` });
    await page.locator('[data-burger]').tap(); await sleep(250); await page.screenshot({ path: `${OUT}/m-menu.png` });
    await page.locator('[data-burger]').tap(); await sleep(200);
    await page.locator('#chi-siamo').scrollIntoViewIfNeeded(); await sleep(600); await page.screenshot({ path: `${OUT}/m-about.png` });
    await page.locator('#servizi').scrollIntoViewIfNeeded(); await sleep(1500); await page.screenshot({ path: `${OUT}/m-services.png` });
    await page.locator('.cars__track').scrollIntoViewIfNeeded(); await sleep(1500);
    log('m paginator:', await page.evaluate(() => [...document.querySelectorAll('.paginator button')].map((b) => b.className || '-').join(' ')));
    await page.screenshot({ path: `${OUT}/m-cars.png` });
  });
})();
