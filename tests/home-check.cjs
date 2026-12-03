// Verifica home in Playwright (Chrome di sistema). Uso: BASE=... PW_PATH=... node tests/home-check.cjs
const path = require('path');
const { chromium } = require(process.env.PW_PATH || 'playwright');
const OUT = path.join(__dirname, 'output'); require('fs').mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE || 'http://127.0.0.1:8417/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);
async function run(name, opts, fn) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext(opts)).newPage();
  const errors = [], bad = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  try { await fn(page); } finally { log(`[${name}] console:`, errors.length ? errors : 'ok'); log(`[${name}] >=400:`, bad.length ? bad : 'nessuna'); await browser.close(); }
}
(async () => {
  await run('desktop-1440', { viewport: { width: 1440, height: 900 } }, async (page) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' }); await sleep(4200);
    log('header:', await page.evaluate(() => { const l = document.querySelector('.site-header__logo').getBoundingClientRect(); const p = document.querySelector('.pill--desktop').getBoundingClientRect(); return { logoLeft: Math.round(l.left), logoTop: Math.round(l.top), pillRight: Math.round(innerWidth - p.right), pillTop: Math.round(p.top), pillW: Math.round(p.width), pillH: Math.round(p.height) }; }));
    log('stage tiles presenti:', await page.evaluate(() => !!document.querySelector('.stage__tiles')), '· griglia servizi presente:', await page.evaluate(() => !!document.querySelector('.services')));
    await page.screenshot({ path: `${OUT}/d-stage.png` });
    await page.evaluate(() => scrollTo(0, innerHeight * 1.2)); await sleep(800);
    log('dopo 1.2 schermi:', await page.evaluate(() => ({ scrolled: document.querySelector('.site-header').className, logoOpacity: getComputedStyle(document.querySelector('.site-header__logo')).opacity, pillLogo: getComputedStyle(document.querySelector('.pill__logo')).display })));
    await page.locator('#chi-siamo').scrollIntoViewIfNeeded(); await sleep(600);
    log('chi siamo:', await page.evaluate(() => { const s = document.querySelector('.about').getBoundingClientRect(); const t = document.querySelector('.about__text').getBoundingClientRect(); const i = document.querySelector('.about__img').getBoundingClientRect(); return { margineSx: Math.round(t.left), margineDx: Math.round(innerWidth - i.right), testo: [Math.round(t.left), Math.round(t.right)], img: [Math.round(i.left), Math.round(i.right)] }; }));
    await page.screenshot({ path: `${OUT}/d-about.png` });
    await page.locator('#servizi').scrollIntoViewIfNeeded(); await page.mouse.wheel(0, 300); await sleep(1500);
    log('schede servizi:', await page.evaluate(() => document.querySelectorAll('.cars__wrap .car').length));
    await page.locator('.cars__wrap .car').first().hover(); await sleep(700);
    log('larghezze hover:', await page.evaluate(() => [...document.querySelectorAll('.cars__wrap .car')].slice(0, 2).map((c) => Math.round(c.getBoundingClientRect().width)).join(' / ')));
    await page.screenshot({ path: `${OUT}/d-services.png` });
    await page.evaluate(() => scrollTo(0, document.querySelector('footer').offsetTop - innerHeight + 50)); await sleep(1500);
    log('footer colonne:', await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].map((c) => (+getComputedStyle(c).opacity).toFixed(2)).join(' ')));
    log('header in footer (top footer a innerHeight-50, atteso false):', await page.evaluate(() => document.querySelector('.site-header').classList.contains('in-footer')));
    const mid = await page.evaluate(() => [...document.querySelectorAll('.f-logo [data-letter]')].slice(0, 3).map((l) => l.style.transform).join(' | '));
    log('logo footer a inizio footer:', mid);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await sleep(3500);
    log('logo footer a fine pagina:', await page.evaluate(() => ({ lettere: [...document.querySelectorAll('.f-logo [data-letter]')].map((l) => l.style.transform).slice(0, 2).join(' | '), trattino: document.querySelector('.f-logo [data-dash]').style.transform, ultime: [...document.querySelectorAll('.f-logo [data-letter]')].slice(-1)[0].style.transform })));
    log('header a fine pagina (atteso in-footer):', await page.evaluate(() => ({ inFooter: document.querySelector('.site-header').classList.contains('in-footer'), pillOpacity: getComputedStyle(document.querySelector('.pill-wrap')).opacity })));
    await page.screenshot({ path: `${OUT}/d-footer.png` });
  });
  await run('mobile-390', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, async (page) => {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' }); await sleep(4200);
    await page.screenshot({ path: `${OUT}/m-stage.png` });
    await page.locator('[data-burger]').tap(); await sleep(250);
    log('m menu:', await page.evaluate(() => getComputedStyle(document.querySelector('[data-mobile-menu]')).opacity)); await page.screenshot({ path: `${OUT}/m-menu.png` });
    await page.locator('[data-burger]').tap(); await sleep(200);
    await page.locator('#chi-siamo').scrollIntoViewIfNeeded(); await sleep(500); await page.screenshot({ path: `${OUT}/m-about.png` });
    await page.evaluate(() => document.querySelector('.cars__track').scrollIntoView()); await sleep(1200); await page.screenshot({ path: `${OUT}/m-services.png` });
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await sleep(3500); await page.screenshot({ path: `${OUT}/m-footer.png` });
  });
})();
