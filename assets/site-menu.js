/* Mobilna nawigacja */
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  function zamknijMenu() {
    links.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Otwórz menu');
  }

  toggle.addEventListener('click', function () {
    var otwarte = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(otwarte));
    toggle.setAttribute('aria-label', otwarte ? 'Zamknij menu' : 'Otwórz menu');
  });
  links.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', zamknijMenu);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      zamknijMenu();
      toggle.focus();
    }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1200) zamknijMenu();
  });
})();
