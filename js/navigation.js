// Shared by the English site, including nested articles and course pages.
(() => {
  const header = document.querySelector('.studio-nav');
  if (!header) return;
  const trigger = header.querySelector('.menu-trigger');
  const products = header.querySelector('.products-trigger');
  const dropdown = header.querySelector('.product-links');
  const nav = header.querySelector('.nav__links');
  const mobile = matchMedia('(max-width: 1210px)');

  function showProducts(open) {
    products.setAttribute('aria-expanded', String(open));
    dropdown.hidden = !open;
  }
  function showNav(open) {
    header.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    trigger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (!open) showProducts(false);
  }
  header.classList.add('ready');
  trigger.addEventListener('click', () => showNav(!header.classList.contains('is-open')));
  products.addEventListener('click', () => showProducts(dropdown.hidden));
  mobile.addEventListener('change', () => showNav(false));
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a')) showNav(false);
    else if (!e.target.closest('.products-menu')) showProducts(false);
  });
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) showNav(false);
    if (!e.target.closest('.products-menu')) showProducts(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!dropdown.hidden) {
      showProducts(false);
      products.focus();
    } else if (header.classList.contains('is-open')) {
      showNav(false);
      trigger.focus();
    }
  });
  nav.addEventListener('click', e => {
    if (e.target.closest('.product-links a')) (mobile.matches ? trigger : products).focus({preventScroll:true});
  });
})();
