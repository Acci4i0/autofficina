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
    log('font e rosso:', await page.evaluate(() => ({ body: getComputedStyle(document.body).fontFamily.split(',')[0], archivoCaricato: document.fonts.check('500 16px Archivo'), prenota: getComputedStyle(document.querySelector('.pill__cta')).backgroundColor, trattino: getComputedStyle(document.querySelector('.site-header__logo .logo__ink .logo-dash > span')).backgroundColor, etichettaHero: getComputedStyle(document.querySelector('.hero__label')).color, marchiIntro: [...document.querySelectorAll('.intro__brands svg')].map((v) => v.getAttribute('aria-label')).join(', ') })));
    log('voci del riquadro (senza telefono):', await page.evaluate(() => [...document.querySelectorAll('.pill__item')].map((a) => a.textContent).join(' | ')));
    log('hero:', await page.evaluate(() => { const h = document.querySelector('[data-hero]').getBoundingClientRect(); const i = document.querySelector('.intro p').getBoundingClientRect(); const l = document.querySelector('.hero__label').getBoundingClientRect(); return { altezza: Math.round(h.height), atteso: innerHeight - 64, voci: document.querySelectorAll('[data-hero-item]').length, labelLeft: Math.round(l.left), introTop: Math.round(i.top), introLeft: Math.round(i.left), reel: document.querySelector('[data-reel]').currentSrc.split('/').pop() }; }));
    await page.screenshot({ path: `${OUT}/d-stage.png` });
    await page.hover('[data-hero-item] >> nth=3'); await sleep(300);
    log('hover voce 4:', await page.evaluate(() => { const a = document.querySelector('.hero__item.is-active'); return { attiva: [...document.querySelectorAll('[data-hero-item]')].indexOf(a), colore: getComputedStyle(a).color, categoria: getComputedStyle(a.querySelector('.hero__cat')).visibility, alt: getComputedStyle(a.querySelector('.hero__alt')).visibility, layer: [...document.querySelectorAll('[data-hero-layer]')].map((l) => l.classList.contains('is-hidden') ? 0 : 1).join(''), reelNascosto: document.querySelector('[data-reel]').hidden }; }));
    await page.screenshot({ path: `${OUT}/d-hero-hover.png` });
    await page.mouse.move(10, 880);
    await page.evaluate(() => scrollTo(0, 400)); await sleep(500);
    log('parallax a scrollY 400:', await page.evaluate(() => document.querySelector('.hero__media').style.transform));
    await page.evaluate(() => scrollTo(0, innerHeight * 1.2)); await sleep(800);
    log('dopo 1.2 schermi:', await page.evaluate(() => ({ scrolled: document.querySelector('.site-header').className, logoOpacity: getComputedStyle(document.querySelector('.site-header__logo')).opacity, pillLogo: getComputedStyle(document.querySelector('.pill__logo')).display })));
    await page.evaluate(() => { const h = document.querySelector('[data-horizon]'); scrollTo(0, h.offsetTop + h.offsetHeight / 2 - innerHeight / 2); }); await sleep(2200);
    log('chi siamo (horizon):', await page.evaluate(() => { const h = document.querySelector('[data-horizon]'); const c = document.querySelector('.hz-stats__col').getBoundingClientRect(); return { webgl: h.dataset.gl || 'off (fascia CSS)', colonna: [Math.round(c.left), Math.round(c.right)], visibili: [...document.querySelectorAll('.hz-stats__eyebrow,.hz-stats__col,.hz-stat')].map((e) => (+getComputedStyle(e).opacity).toFixed(2)).join(' '), link: [...document.querySelectorAll('.hz-stat')].map((a) => a.getAttribute('href').slice(0, 30)) }; }));
    await page.screenshot({ path: `${OUT}/d-about.png` });
    await page.locator('#servizi').scrollIntoViewIfNeeded(); await page.mouse.wheel(0, 300); await sleep(1500);
    log('schede servizi:', await page.evaluate(() => document.querySelectorAll('.cars__wrap .car').length));
    await page.locator('.cars__wrap .car').first().hover(); await sleep(700);
    log('file e larghezze in hover (prima scheda):', await page.evaluate(() => [...document.querySelectorAll('.cars__wrap .car')].map((c) => Math.round(c.getBoundingClientRect().width) + '@y' + Math.round(c.getBoundingClientRect().top)).join(' ')));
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
    log('m hero:', await page.evaluate(() => ({ voci: document.querySelectorAll('[data-hero-item]').length, reel: document.querySelector('[data-reel]').currentSrc.split('/').pop(), layerCaricati: [...document.querySelectorAll('[data-hero-layer] img')].filter((i) => i.currentSrc).length })));
    await page.screenshot({ path: `${OUT}/m-stage.png` });
    await page.locator('[data-burger]').tap(); await sleep(250);
    log('m menu:', await page.evaluate(() => getComputedStyle(document.querySelector('[data-mobile-menu]')).opacity)); await page.screenshot({ path: `${OUT}/m-menu.png` });
    await page.locator('[data-burger]').tap(); await sleep(200);
    await page.evaluate(() => { const h = document.querySelector('[data-horizon]'); scrollTo(0, h.offsetTop + h.offsetHeight / 2 - innerHeight / 2); }); await sleep(2200);
    log('m chi siamo visibili:', await page.evaluate(() => [...document.querySelectorAll('.hz-stats__eyebrow,.hz-stats__content,.hz-stat')].map((e) => (+getComputedStyle(e).opacity).toFixed(2)).join(' ')));
    await page.screenshot({ path: `${OUT}/m-about.png` });
    await page.evaluate(() => document.querySelector('.cars__track').scrollIntoView()); await sleep(1200); await page.screenshot({ path: `${OUT}/m-services.png` });
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await sleep(3500); await page.screenshot({ path: `${OUT}/m-footer.png` });
    log('m footer:', await page.evaluate(() => ({ colonne: getComputedStyle(document.querySelector('.f-nav')).gridTemplateColumns, fuoriSchermo: [...document.querySelectorAll('.f-link')].filter((l) => l.getBoundingClientRect().right > innerWidth).length, vociSuDueRighe: [...document.querySelectorAll('.f-link')].filter((l) => l.getBoundingClientRect().height > 20).length })));
    const pos = page.locator('a[data-confirm]'); await pos.tap(); await sleep(100);
    log('m posizione al primo tocco:', await pos.textContent(), '· pagina ancora qui:', page.url().startsWith(BASE));
  });
})();
