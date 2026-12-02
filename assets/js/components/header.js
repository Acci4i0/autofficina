// Header Porsche (assoluto, scorre con la pagina) + menu mobile newland (67914 f(): overlay a opacità 100ms).
export function initHeader() {
  const header = document.querySelector('.site-header');
  const burger = document.querySelector('[data-burger]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (!header || !burger || !menu) return;
  let open = false;
  const render = () => {
    burger.classList.toggle('is-active', open);
    burger.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    header.classList.toggle('is-menu-open', open);
    if (open) menu.scrollTop = 0;
  };
  burger.addEventListener('click', () => { open = !open; render(); });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { open = false; render(); }));
  render();
}
