(() => {
  const root = document.documentElement;
  const header = document.querySelector('#site-header');
  const themeToggle = document.querySelector('#theme-toggle');
  const menuToggle = document.querySelector('#menu-toggle');
  const primaryNav = document.querySelector('#primary-nav');
  const scrollProgress = document.querySelector('#scroll-progress');
  const copyBtn = document.querySelector('#copy-llms');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('ra-theme', next);
    } catch {}
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = next === 'light' ? '#fafafa' : '#09090b';
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(next === 'light'));
    }
  }

  if (themeToggle) {
    applyTheme(root.dataset.theme || 'dark');
    themeToggle.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
    });
  }

  function closeMenu() {
    if (!header || !menuToggle) return;
    header.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (header && menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const open = header.classList.toggle('menu-open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  if (scrollProgress) {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      scrollProgress.style.transform = `scaleX(${ratio})`;
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
  }

  if (!reduceMotion) {
    let activeCard = null;
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    document.addEventListener(
      'pointermove',
      (e) => {
        const card = e.target && e.target.closest ? e.target.closest('.card-spot') : null;
        if (!card) return;
        activeCard = card;
        pointerX = e.clientX;
        pointerY = e.clientY;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            if (!activeCard) return;
            const rect = activeCard.getBoundingClientRect();
            activeCard.style.setProperty('--spot-x', `${Math.round(pointerX - rect.left)}px`);
            activeCard.style.setProperty('--spot-y', `${Math.round(pointerY - rect.top)}px`);
          });
        }
      },
      { passive: true }
    );
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const cmd = 'curl -fsSL https://ridlo.id/llms.txt';
      try {
        await navigator.clipboard.writeText(cmd);
        copyBtn.textContent = 'Copied ✓';
      } catch {
        copyBtn.textContent = 'ridlo.id/llms.txt';
      }
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
      }, 1800);
    });
  }

  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const repoCards = Array.from(document.querySelectorAll('#repo-grid .repo-card'));
  if (filterButtons.length && repoCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';
        filterButtons.forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle('active', isCurrent);
          b.setAttribute('aria-selected', String(isCurrent));
        });
        repoCards.forEach((card) => {
          card.hidden = filter !== 'all' && card.dataset.category !== filter;
        });
      });
    });
  }

  // Hero interactive knowledge graph preview
  const canvas = document.querySelector('#hero-graph');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const ecosystemNodes = [
      { label: 'ridlo.id', kind: 'venture', r: 6.5 },
      { label: 'SAIF', kind: 'venture', r: 5.5 },
      { label: 'saif-agent', kind: 'infra', r: 5 },
      { label: 'Amal Produktif', kind: 'venture', r: 5.5 },
      { label: 'WAQF Framework', kind: 'note', r: 5.5 },
      { label: 'Odoo 18–20', kind: 'venture', r: 4.8 },
      { label: 'FlareRoute', kind: 'infra', r: 4.8 },
      { label: 'OpenMuamalah', kind: 'sharia', r: 5 },
      { label: 'waflare', kind: 'infra', r: 4.5 },
      { label: 'edge-anything', kind: 'infra', r: 4.5 },
      { label: 'Waqf DAO', kind: 'sharia', r: 4.5 },
      { label: 'Quant Risk OS', kind: 'note', r: 4.5 },
      { label: 'Nazhir.id', kind: 'venture', r: 4.5 },
      { label: 'Stack Rp0', kind: 'infra', r: 4.2 },
      { label: 'PT PIB', kind: 'venture', r: 4.8 },
      { label: 'LLM Wiki', kind: 'note', r: 4.5 },
    ];
    const links = [
      [0, 1], [0, 4], [0, 15], [1, 2], [1, 6], [1, 8], [1, 9],
      [2, 6], [2, 15], [3, 5], [3, 12], [3, 14], [4, 3], [4, 7],
      [5, 7], [5, 12], [6, 13], [7, 10], [8, 9], [9, 13], [11, 1], [14, 10],
    ];
    const palette = {
      venture: '#10b981',
      note: '#e5c158',
      infra: '#60a5fa',
      sharia: '#a78bfa',
    };

    let w = 0;
    let h = 0;
    let dpr = 1;
    let points = [];
    let hoverIdx = -1;

    function layout() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      points = ecosystemNodes.map((n, i) => {
        const angle = (i / ecosystemNodes.length) * Math.PI * 2;
        const radiusX = w * (0.22 + (i % 3) * 0.08);
        const radiusY = h * (0.22 + ((i + 1) % 3) * 0.08);
        return {
          ...n,
          x: i === 0 ? w * 0.5 : w * 0.5 + Math.cos(angle) * radiusX,
          y: i === 0 ? h * 0.5 : h * 0.5 + Math.sin(angle) * radiusY,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
        };
      });
    }

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      hoverIdx = points.findIndex((p) => Math.hypot(p.x - px, p.y - py) < p.r + 12);
      canvas.style.cursor = hoverIdx >= 0 ? 'pointer' : 'default';
    });

    canvas.addEventListener('pointerleave', () => {
      hoverIdx = -1;
    });

    function draw() {
      const isLight = root.dataset.theme === 'light';
      ctx.clearRect(0, 0, w, h);

      for (const [ai, bi] of links) {
        const a = points[ai];
        const b = points[bi];
        const active = hoverIdx === ai || hoverIdx === bi;
        ctx.strokeStyle = active
          ? isLight
            ? 'rgba(5, 150, 105, 0.55)'
            : 'rgba(16, 185, 129, 0.55)'
          : isLight
            ? 'rgba(9, 9, 11, 0.12)'
            : 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = active ? 1.2 : 0.7;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      points.forEach((p, idx) => {
        if (!reduceMotion && idx !== 0) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 28 || p.x > w - 28) p.vx *= -1;
          if (p.y < 24 || p.y > h - 24) p.vy *= -1;
        }
        const isHover = idx === hoverIdx;
        const color = palette[p.kind];
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isHover ? p.r + 2.5 : p.r, 0, Math.PI * 2);
        ctx.fill();

        if (idx === 0 || isHover || p.r >= 5.3) {
          ctx.font = isHover ? '600 11px "Geist Mono", monospace' : '500 10px "Geist Mono", monospace';
          ctx.fillStyle = isLight ? '#18181b' : '#e4e4e7';
          ctx.fillText(p.label, p.x + p.r + 6, p.y + 3.5);
        }
      });

      if (!reduceMotion) requestAnimationFrame(draw);
    }

    window.addEventListener('resize', layout);
    layout();
    draw();
  }

  // Hydrate live Second Brain counts & latest stream from ridlo.id/api/brain.json
  async function hydrateSecondBrain() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch('https://ridlo.id/api/brain.json', { signal: controller.signal });
      if (!res.ok) return;
      const data = await res.json();
      const stats = data.stats || {};
      const statMap = {
        notes: stats.atomicNotes,
        essays: stats.essays,
        ventures: stats.ventures,
        edges: stats.connections,
      };
      Object.entries(statMap).forEach(([key, val]) => {
        if (typeof val === 'number') {
          const el = document.querySelector(`[data-stat="${key}"]`);
          if (el) el.textContent = String(val);
        }
      });

      const badge = document.querySelector('#brain-sync-badge');
      if (badge) badge.textContent = 'LIVE · RIDLO.ID';

      const streamEl = document.querySelector('#brain-stream');
      const kg = data.knowledgeGraph || {};
      const notes = Array.isArray(kg.notes) ? kg.notes : [];
      const essays = Array.isArray(kg.essays) ? kg.essays : [];

      if (streamEl && (notes.length || essays.length)) {
        const items = [];
        notes.slice(0, 2).forEach((n) => {
          items.push({
            tag: n.noteId || 'ZK',
            title: n.title || n.slug,
            url: n.url,
            badge: (n.stage || 'note').toUpperCase(),
          });
        });
        essays.slice(0, 4).forEach((e) => {
          const firstTag = Array.isArray(e.tags) && e.tags[0] ? e.tags[0].replace(/-/g, ' ') : 'essay';
          items.push({
            tag: 'ESSAY',
            title: e.title || e.slug,
            url: e.url,
            badge: firstTag.toUpperCase(),
          });
        });

        const validItems = items.filter((item) => typeof item.url === 'string' && item.url.startsWith('https://'));
        if (validItems.length >= 4) {
          streamEl.replaceChildren(
            ...validItems.slice(0, 6).map((item) => {
              const li = document.createElement('li');
              const a = document.createElement('a');
              a.href = item.url;
              a.target = '_blank';
              a.rel = 'noopener';

              const time = document.createElement('time');
              time.textContent = item.tag;

              const span = document.createElement('span');
              span.textContent = item.title;

              const b = document.createElement('b');
              b.textContent = item.badge;

              a.append(time, span, b);
              li.appendChild(a);
              return li;
            })
          );
        }
      }
    } catch {
      // Fallback HTML remains cleanly intact when offline or blocked
    } finally {
      clearTimeout(timer);
    }
  }

  hydrateSecondBrain();
})();
