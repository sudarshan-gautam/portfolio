(() => {
  // 1. Color scheme toggle (System -> Light -> Dark) synced with <meta name="color-scheme">
  const meta = document.querySelector('meta[name="color-scheme"]');
  const themeBtn = document.getElementById('themeToggle');
  const themeLabel = themeBtn.querySelector('.theme-label');

  function resolvedScheme() {
    const val = meta.content;
    if (val === 'light' || val === 'dark') return val;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function updateThemeLabel() {
    const mode = meta.content;
    const active = resolvedScheme();
    themeLabel.textContent = mode === 'light dark' ? `Auto (${active})` : active[0].toUpperCase() + active.slice(1);
  }

  themeBtn.addEventListener('click', () => {
    const current = resolvedScheme();
    const target = current === 'dark' ? 'light' : 'dark';
    const osDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const osScheme = osDark ? 'dark' : 'light';

    if (target === osScheme) {
      try { localStorage.removeItem('color-scheme'); } catch (_) {}
      meta.content = 'light dark';
    } else {
      try { localStorage.setItem('color-scheme', target); } catch (_) {}
      meta.content = target;
    }
    updateThemeLabel();
  });

  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme') {
      meta.content = e.newValue ?? 'light dark';
      updateThemeLabel();
    }
  });
  updateThemeLabel();

  // 2. Privacy-first CV Request <dialog> + closedby="any" fallback for Safari
  const cvDialog = document.getElementById('cvDialog');
  for (const id of ['requestCvNav', 'requestCvHero', 'requestCvContact']) {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => cvDialog.showModal());
  }

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    cvDialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, cvDialog); });
    cvDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, cvDialog)) cvDialog.close();
    });
  }

  // 3. Copy email helper
  const copyBtn = document.getElementById('copyEmailBtn');
  const copyStatus = document.getElementById('copyStatus');
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('sudorsun@gmail.com');
      copyStatus.textContent = 'Copied sudorsun@gmail.com to clipboard.';
    } catch (_) {
      copyStatus.textContent = 'Email: sudorsun@gmail.com';
    }
  });

  // 4. Scroll reveal & active nav highlight
  const cards = document.querySelectorAll('.card, .timeline-item');
  cards.forEach((el) => el.classList.add('reveal'));
  const revObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          revObs.unobserve(en.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  cards.forEach((el) => revObs.observe(el));

  const navLinks = document.querySelectorAll('.nav-links a');
  const secObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const id = en.target.id;
          navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );
  document.querySelectorAll('main section[id]').forEach((s) => secObs.observe(s));

  // 5. Full-Page Starlight Gold Waves, Spider-Web & Crawling Spider Canvas
  const canvas = document.getElementById('spiderCanvas');
  const ctx = canvas.getContext('2d');
  const motionBtn = document.getElementById('motionToggle');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reduceMotion;
  let rafId = null;

  motionBtn.textContent = paused ? 'Play web' : 'Pause web';
  motionBtn.addEventListener('click', () => {
    paused = !paused;
    motionBtn.textContent = paused ? 'Play web' : 'Pause web';
    if (!paused) loop();
    else if (rafId) cancelAnimationFrame(rafId);
  });

  let width = 0;
  let height = 0;
  let time = 0;
  const nodes = [];
  const pointer = { x: -9999, y: -9999 };

  const spider = {
    x: 200,
    y: 220,
    tx: 480,
    ty: 320,
    angle: 0,
    step: 0
  };

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    nodes.length = 0;
    const count = Math.min(58, Math.max(28, Math.floor((width * height) / 26000)));
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35
      });
    }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });

  function drawWaves(rgb) {
    const waveCount = 3;
    for (let w = 0; w < waveCount; w++) {
      ctx.beginPath();
      const baseY = height * (0.28 + w * 0.24);
      const amp = 26 + w * 10;
      const freq = 0.0045 - w * 0.0008;
      const speed = time * (0.65 + w * 0.25);

      for (let x = 0; x <= width; x += 18) {
        const y = baseY + Math.sin(x * freq + speed) * amp + Math.cos(x * freq * 0.5 - speed * 0.7) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${rgb}, ${0.09 - w * 0.015})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  function drawSpider(s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);

    const isDark = resolvedScheme() === 'dark';
    const gold = isDark ? 'rgba(229, 201, 155, 0.88)' : 'rgba(130, 91, 28, 0.85)';
    ctx.strokeStyle = gold;
    ctx.fillStyle = gold;
    ctx.lineWidth = 1.4;

    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const baseAngle = side * (0.45 + i * 0.38) + Math.sin(s.step + i * 1.4 + (side > 0 ? 0 : Math.PI)) * 0.16;
        const jx = Math.cos(baseAngle) * 11;
        const jy = Math.sin(baseAngle) * 11;
        const ex = Math.cos(baseAngle + side * 0.26) * 18;
        const ey = Math.sin(baseAngle + side * 0.26) * 18;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(jx, jy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }

    ctx.beginPath();
    ctx.ellipse(-5.5, 0, 5.8, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(3.2, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);
    const isDark = resolvedScheme() === 'dark';
    const lineRgb = isDark ? '229, 201, 155' : '154, 111, 40';

    drawWaves(lineRgb);

    for (const n of nodes) {
      if (!paused) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (dist < 165) {
          ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - dist / 165) * 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }

      const pd = Math.hypot(nodes[i].x - pointer.x, nodes[i].y - pointer.y);
      if (pd < 190) {
        ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - pd / 190) * 0.42})`;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();
      }
    }

    if (!paused && nodes.length > 0) {
      time += 0.016;
      const dx = spider.tx - spider.x;
      const dy = spider.ty - spider.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 12) {
        const next = nodes[Math.floor(Math.random() * nodes.length)];
        spider.tx = next.x;
        spider.ty = next.y;
      } else {
        spider.angle = Math.atan2(dy, dx);
        spider.x += (dx / dist) * 0.95;
        spider.y += (dy / dist) * 0.95;
        spider.step += 0.16;
      }
    }
    drawSpider(spider);
  }

  function loop() {
    renderFrame();
    if (!paused) rafId = requestAnimationFrame(loop);
  }

  resize();
  renderFrame();
  if (!paused) loop();
})();
