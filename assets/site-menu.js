// Przy braku JS linki pozostają dostępne w zwykłym układzie strony.
document.documentElement.classList.add('menu-ready');
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.nav');
  const menu = nav.querySelector('.nav-links');
  const toggle = nav.querySelector('.nav-toggle');
  const services = nav.querySelector('.nav-services');
  const list = nav.querySelector('.service-options');
  const trigger = nav.querySelector('.service-trigger');
  const mobile = matchMedia('(max-width: 1200px)');

  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
  }
  function close() {
    setMenu(false);
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  trigger?.addEventListener('click', () => {
    trigger.setAttribute('aria-expanded', String(trigger.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) || e.target.closest('a')) close();
    else if (!services?.contains(e.target)) trigger?.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('focusin', e => {
    if (!menu.contains(e.target) && e.target !== toggle) setMenu(false);
    if (!services?.contains(e.target)) trigger?.setAttribute('aria-expanded', 'false');
  });
  // Safari może pomijać odnośniki przy zwykłym Tab. Na końcu listy pozostaw
  // domyślną nawigację, aby zawsze można było wyjść poza otwarte menu.
  nav.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
    const mobileOpen = menu.classList.contains('is-open');
    if (!mobileOpen && trigger?.getAttribute('aria-expanded') !== 'true') return;
    const panel = mobileOpen ? menu : list;
    const stops = [mobileOpen ? toggle : trigger, ...panel.querySelectorAll('a[href]')];
    const index = stops.indexOf(e.target);
    if (index < 0) return;
    const next = stops[index + (e.shiftKey ? -1 : 1)];
    if (next) {
      e.preventDefault();
      next.focus();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (menu.classList.contains('is-open')) { close(); toggle.focus(); }
    else if (trigger?.getAttribute('aria-expanded') === 'true') { close(); trigger.focus(); }
  });

  // Zachowaj dostępny fokus, gdy zmiana szerokości ukrywa bieżącą kontrolkę.
  function restoreFocus(from) {
    if (mobile.matches && menu.contains(from) && !menu.classList.contains('is-open')) toggle.focus();
    if (!mobile.matches && (from === toggle || list?.contains(from))) (trigger || menu.querySelector('a')).focus();
  }
  nav.addEventListener('focusout', e => {
    if (!e.relatedTarget && !e.target.getClientRects().length) {
      queueMicrotask(() => { if (document.activeElement === document.body) restoreFocus(e.target); });
    }
  });
  mobile.addEventListener('change', () => {
    const from = document.activeElement;
    close();
    restoreFocus(from);
  });
  window.addEventListener('pageshow', close);
});
