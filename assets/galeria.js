// Zdjęcia zmienia wyłącznie użytkownik. Linki i pełna lista działają też bez JS.
(() => {
  const subject = document.querySelector('.showcase');
  const cover = subject.querySelector('img');
  const link = subject.querySelector('a');
  const slides = [
    [cover.getAttribute('src'), cover.alt, link.lastElementChild.textContent, link.href, cover.srcset],
    ['/assets/images/bb03b9d0254d17bf.webp', 'Okablowanie i zabezpieczenia rozdzielnicy', 'Rozdzielnica', '/instalacje-elektryczne/'],
    ['/assets/images/ogrod-z-robotem-koszacym-1024.webp', 'Trawnik przy żywopłocie i rabacie z hortensjami', 'Trawnik z robotem koszącym', '/nawadnianie-ogrodow/'],
    ['/assets/images/wideodomofon-klawiatura-720.webp', 'Wideodomofon zamontowany przy furtce', 'Panel przy furtce', '/montaz-wideodomofonow/']
  ];

  function controls(area, change) {
    area.querySelector('.prev').addEventListener('click', () => change(-1));
    area.querySelector('.next').addEventListener('click', () => change(1));
    area.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        change(e.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    let start;
    area.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    area.addEventListener('touchend', e => {
      if (!start || e.touches.length || window.visualViewport?.scale > 1) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(52, 2 * Math.abs(dy))) change(dx < 0 ? 1 : -1);
      start = null;
    }, {passive:true});
    area.addEventListener('touchcancel', () => { start = null; });
  }

  let current = 0;
  controls(subject, step => {
    current = (current + step + slides.length) % slides.length;
    const [url, alt, label, href, srcset] = slides[current];
    cover.srcset = srcset || url;
    cover.alt = alt;
    link.href = href;
    link.firstElementChild.textContent = '0' + (current + 1) + ' / 04';
    link.lastElementChild.textContent = label;
  });
  subject.querySelector('.arrows').hidden = false;

  const dialog = document.querySelector('.viewer');
  if (!dialog?.showModal) return;
  const items = [...document.querySelectorAll('#realizacje figure')];
  let index = 0;
  function show(step) {
    index = (index + step + items.length) % items.length;
    const item = items[index];
    const full = dialog.querySelector('img');
    full.src = item.querySelector('a').href;
    full.alt = item.querySelector('img').alt;
    dialog.querySelector('.mono').textContent = (index + 1) + ' / ' + items.length;
    dialog.querySelector('p').textContent = item.querySelector('figcaption').textContent;
    const action = dialog.querySelector('a');
    action.href = item.dataset.service || '#wycena-' + item.dataset.quote;
    action.textContent = item.dataset.service ? 'Poznaj zakres usługi →' : 'Sprawdź koszt montażu →';
  }
  controls(dialog, show);
  items.forEach((item, i) => {
    const opener = item.querySelector('a');
    opener.setAttribute('aria-haspopup','dialog');
    opener.addEventListener('click', e => {
      if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      index = i;
      show(0);
      dialog.showModal();
    });
  });
  dialog.querySelector('.viewer-top button').addEventListener('click', () => dialog.close());
  dialog.querySelector('a').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    const box = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) dialog.close();
  });
})();
