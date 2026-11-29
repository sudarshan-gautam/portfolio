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
  for (const id of ['requestCvNav', 'requestCvHero', 'requestCvInline']) {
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
    { threshold: 0.12 }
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
    { rootMargin: '-40% 0px -50% 0px' }
  );
  document.querySelectorAll('main section[id]').forEach((s) => secObs.observe(s));

  // 5. Starlight Gold Spider-Web & Crawling Spider Canvas (with Pause control + reduced motion)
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
  const nodes = [];
  const pointer = { x: -9999, y: -9999 };

  const spider = {
    x: 180,
    y: 160,
    tx: 420,
    ty: 240,
    angle: 0,
    step: 0
  };

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    nodes.length = 0;
    const count = Math.min(48, Math.max(24, Math.floor((width * height) / 22000)));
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
  document.querySelector('.hero').addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
  });

  function drawSpider(s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);

    const isDark = resolvedScheme() === 'dark';
    const gold = isDark ? 'rgba(229, 201, 155, 0.85)' : 'rgba(130, 91, 28, 0.85)';
    ctx.strokeStyle = gold;
    ctx.fillStyle = gold;
    ctx.lineWidth = 1.3;

    // 8 articulated legs
    for (let side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const baseAngle = side * (0.45 + i * 0.38) + Math.sin(s.step + i * 1.4 + (side > 0 ? 0 : Math.PI)) * 0.14;
        const jx = Math.cos(baseAngle) * 10;
        const jy = Math.sin(baseAngle) * 10;
        const ex = Math.cos(baseAngle + side * 0.25) * 17;
        const ey = Math.sin(baseAngle + side * 0.25) * 17;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(jx, jy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }

    // Abdomen & cephalothorax
    ctx.beginPath();
    ctx.ellipse(-5, 0, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(3, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);
    const isDark = resolvedScheme() === 'dark';
    const lineRgb = isDark ? '229, 201, 155' : '154, 111, 40';

    for (const n of nodes) {
      if (!paused) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }
    }

    // Connect web filaments
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 155) {
          ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - dist / 155) * 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }

      // Connect to pointer
      const pd = Math.hypot(nodes[i].x - pointer.x, nodes[i].y - pointer.y);
      if (pd < 180) {
        ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - pd / 180) * 0.38})`;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();
      }
    }

    // Move crawling spider along web nodes
    if (!paused && nodes.length > 0) {
      const dx = spider.tx - spider.x;
      const dy = spider.ty - spider.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 10) {
        const next = nodes[Math.floor(Math.random() * nodes.length)];
        spider.tx = next.x;
        spider.ty = next.y;
      } else {
        spider.angle = Math.atan2(dy, dx);
        spider.x += (dx / dist) * 0.85;
        spider.y += (dy / dist) * 0.85;
        spider.step += 0.14;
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
