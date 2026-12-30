(() => {
  const panel = document.querySelector('.home-intro .hero-inner');
  const canvas = panel?.querySelector('canvas.circuit');
  const toggle = panel?.querySelector('.circuit-toggle');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !toggle) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let visible = true;
  let frame = 0, last = 0, elapsed = 0;
  let wires = [], branches = [];
  const gold = '#ffc400';

  // Długość faktycznej trasy pozwala przejść przez każdy zakręt bez skrótów.
  function route(points) {
    let length = 0;
    const sections = [];
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1];
      const dx = points[i][0] - x, dy = points[i][1] - y;
      const size = Math.hypot(dx, dy);
      if (!size) continue;
      sections.push({x, y, ux:dx/size, uy:dy/size, start:length, end:length+size});
      length += size;
    }
    return {points, sections, length};
  }

  function layout() {
    const box = panel.getBoundingClientRect();
    const w = box.width, h = box.height;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2300000 / (w*h)));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(canvas.width/w, 0, 0, canvas.height/h, 0, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
    const rect = selector => panel.querySelector(selector).getBoundingClientRect();
    const top = rect('.eyebrow').top - box.top;
    const title = rect('h1'), t = title.top - box.top, line = title.height;
    const below = (title.bottom + rect('.hero-sub').top)/2 - box.top;
    const sign = rect('.signature');
    const gap = (rect('.hero-ctas').bottom + sign.top)/2 - box.top;
    const bottom = box.bottom - sign.bottom;
    const y1 = h - bottom*.38, y2 = h - bottom*.83;
    const turn = Math.min(w*.82, sign.right - box.left - 53);
    wires = [
      route([[w+3,t+.12*line],[w*.90,t+.12*line],[w*.90,top*.38],[w*.70,top*.38],
        [w*.70,top*.76],[w*.49,top*.76],[w*.49,top*.38],[w*.16,top*.38]]),
      route([[w+3,t+.54*line],[w*.84,t+.54*line],[w*.84,t+.36*line],
        [w*.72,t+.36*line],[w*.72,below],[w*.44,below],[w*.44,t+.70*line],[w*.22,t+.70*line]]),
      route([[w+3,gap],[turn,gap],[turn,y1],[w*.61,y1],[w*.61,y2],[w*.38,y2],
        [w*.38,y1],[w*.10,y1]])
    ];
    branches = [
      [[w*.72,t+.61*line],[w*.56,t+.61*line],[w*.56,t+.42*line]],
      [[turn,gap],[w*.56,gap]]
    ];
    draw();
  }

  function dot(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2*Math.PI);
    ctx.fill();
  }

  function trace(points) {
    ctx.strokeStyle = 'rgba(255,196,0,.29)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.stroke();
    const [x,y] = points[points.length-1];
    dot(x,y,3,'#a27f21');
  }

  function pulse(wire, index) {
    const tail = Math.min(86, wire.length*.15);
    const front = ((elapsed/3700 + index/3 + .14) % 1) * (wire.length+tail);
    for (const part of wire.sections) {
      const a = Math.max(part.start, front-tail), b = Math.min(part.end, front);
      if (a >= b) continue;
      const {x,y,ux,uy,start} = part;
      const ax = x + ux*(a-start), ay = y + uy*(a-start);
      const bx = x + ux*(b-start), by = y + uy*(b-start);
      const color = ctx.createLinearGradient(ax,ay,bx,by);
      color.addColorStop(0, 'rgba(255,196,0,'+(1-(front-a)/tail)+')');
      color.addColorStop(1, 'rgba(255,196,0,'+(1-(front-b)/tail)+')');
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ax,ay);
      ctx.lineTo(bx,by);
      ctx.stroke();
      if (b === front) {
        const glow = ctx.createRadialGradient(bx,by,0,bx,by,13);
        glow.addColorStop(0, 'rgba(255,196,0,.83)');
        glow.addColorStop(1, 'rgba(255,196,0,0)');
        dot(bx,by,13,glow);
        dot(bx,by,3.8,gold);
        dot(bx,by,2.1,'#fffada');
      }
    }
  }

  function draw() {
    ctx.save();
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    for (const wire of wires) trace(wire.points);
    branches.forEach(trace);
    wires.forEach(pulse);
  }

  function tick(now) {
    if (!last || now-last >= 1000/32) {
      if (last) elapsed += Math.min(100, now-last);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
    toggle.classList.toggle('paused', paused);
    const label = (paused ? 'Uruchom' : 'Wstrzymaj') + ' animację przepływu prądu';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }

  // Redukcja ruchu wyłącza autostart. Przycisk daje wybór na tej stronie.
  toggle.addEventListener('click', () => { paused = !paused; update(); });
  reduced.addEventListener('change', () => { if (reduced.matches) { paused = true; update(); } });
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pageshow', () => { layout(); update(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(panel);
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(layout);
    [panel, ...panel.querySelectorAll('.eyebrow,h1,.hero-sub,.hero-ctas,.signature')].forEach(el => observer.observe(el));
  } else {
    window.addEventListener('resize', layout);
  }
  toggle.hidden = false;
  canvas.hidden = false;
  layout();
  update();
})();
