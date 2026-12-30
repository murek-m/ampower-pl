// Położenie przewodów zależy od układu treści. Same impulsy animuje CSS.
(() => {
  const panel = document.querySelector('.home-intro .hero-inner');
  const circuit = panel?.querySelector('.circuit');
  const toggle = panel?.querySelector('.circuit-toggle');
  if (!circuit || !toggle) return;

  const wires = circuit.querySelectorAll('g');
  const eyebrow = panel.querySelector('.eyebrow');
  const actions = panel.querySelector('.hero-ctas');
  const signature = panel.querySelector('.signature');
  let paused = false;
  let visible = true;

  function drawWire(group, points) {
    const path = points.map(([x, y], i) => (i ? 'L' : 'M') + Math.round(x) + ' ' + Math.round(y)).join(' ');
    const [endX, endY] = points[points.length - 1];
    group.querySelectorAll('path').forEach(line => line.setAttribute('d', path));
    const contact = group.querySelector('circle');
    contact.setAttribute('cx', Math.round(endX));
    contact.setAttribute('cy', Math.round(endY));
  }

  function layout() {
    const box = panel.getBoundingClientRect();
    const w = box.width;
    const h = box.height;
    const top = eyebrow.getBoundingClientRect().top - box.top;
    const sign = signature.getBoundingClientRect();
    const bottom = box.bottom - sign.bottom;
    const buttons = actions.getBoundingClientRect();
    const edge = w - Math.min(18, (box.right - buttons.right) / 2);
    const mid = (buttons.bottom + sign.top) / 2 - box.top;
    const y1 = top * .38, y2 = top * .72;
    const y3 = h - bottom * .74, y4 = h - bottom * .41;

    drawWire(wires[0], [[w + 2, y1], [w * .85, y1], [w * .85, y2], [w * .59, y2], [w * .59, y1], [w * .34, y1]]);
    drawWire(wires[1], [[w + 2, h * .28], [edge, h * .28], [edge, mid], [w * .63, mid]]);
    drawWire(wires[2], [[w + 2, y4], [w * .84, y4], [w * .84, y3], [w * .47, y3], [w * .47, y4], [w * .19, y4]]);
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
    [panel, eyebrow, actions, signature].forEach(element => observer.observe(element));
  } else {
    window.addEventListener('resize', layout);
  }
  layout();
  update();
  circuit.removeAttribute('hidden');
  toggle.hidden = false;
})();
