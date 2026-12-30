(() => {
  const panel = document.querySelector('.home-intro .hero-inner');
  const circuit = panel?.querySelector('.circuit');
  const toggle = panel?.querySelector('.circuit-toggle');
  if (!circuit || !toggle) return;

  const heading = panel.querySelector('h1');
  const texts = [];
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    texts.push(range);
  }
  let paused = false;
  let visible = true;

  // Oryginalny rysunek zajmuje ostatnie 500 jednostek widoku 1200 × 640.
  // Dopasuj okno SVG do miejsca za najdłuższym wierszem, także po zmianie fontu.
  function layout() {
    const box = panel.getBoundingClientRect();
    const title = heading.getBoundingClientRect();
    const end = Math.max(...texts.flatMap(text => Array.from(text.getClientRects(), line => line.right)));
    const space = box.right - end - 12;
    const scale = Math.min(space / 520, (title.height + 30) / 640);
    if (!Number.isFinite(scale) || scale < 0.09) {
      circuit.setAttribute('hidden', '');
      toggle.hidden = true;
      return;
    }
    circuit.style.width = 520 * scale + 'px';
    circuit.style.height = 640 * scale + 'px';
    circuit.style.top = title.top - box.top + title.height / 2 - 320 * scale + 'px';
    circuit.style.setProperty('--wire-width', 1.5 / scale);
    circuit.style.setProperty('--contact-radius', 3.5 / scale + 'px');
    circuit.removeAttribute('hidden');
    toggle.hidden = false;
  }

  function update() {
    circuit.classList.toggle('running', visible && !paused);
    toggle.classList.toggle('paused', paused);
    const label = (paused ? 'Wznów' : 'Wstrzymaj') + ' animację przepływu prądu';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }

  toggle.addEventListener('click', () => { paused = !paused; update(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(panel);
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(layout);
    observer.observe(panel);
    observer.observe(heading);
  } else {
    window.addEventListener('resize', layout);
  }
  layout();
  update();
  document.fonts.ready.then(layout);
})();
