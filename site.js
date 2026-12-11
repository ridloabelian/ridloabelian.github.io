(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const qsa = (s, r) => Array.from((r || document).querySelectorAll(s));

  function rafThrottle(fn) {
    let scheduled = false;
    return () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        fn();
      });
    };
  }

  // 1. Nav progressive blur + retracting wordmark + CTA visibility
  const nav = document.getElementById('nav');
  const heroEl = document.getElementById('hero');
  const heroActions = document.querySelector('#hero .hero__actions');
  const footerEl = document.getElementById('join');
  let logoRetracted = false;
  let heroPast = false;
  let atFooter = false;

  function updateLogoRetract() {
    const next = heroPast && !atFooter;
    if (!nav || next === logoRetracted) return;
    logoRetracted = next;
    nav.classList.toggle('nav--logo-retract', next);
  }

  function setHeroPast(past) {
    if (!nav || past === heroPast) return;
    heroPast = past;
    nav.classList.toggle('nav--cta-visible', past);
    updateLogoRetract();
  }

  function setAtFooter(at) {
    if (at === atFooter) return;
    atFooter = at;
    updateLogoRetract();
  }

  function onNavScroll() {
    if (!nav) return;
    const y = window.scrollY || 0;
    const raw = Math.min(1, y / 320);
    const t = 1 - Math.pow(1 - raw, 2.4);
    nav.style.setProperty('--nav-blur', `${(t * 26).toFixed(1)}px`);
    nav.style.setProperty('--nav-bg', (t * 0.88).toFixed(3));
    nav.style.setProperty('--nav-fade', t.toFixed(3));
  }

  window.addEventListener('scroll', rafThrottle(onNavScroll), { passive: true });
  onNavScroll();

  if (heroActions && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        if (!e) return;
        setHeroPast(!e.isIntersecting && e.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    ).observe(heroActions);
  }

  if (footerEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        if (e) setAtFooter(e.isIntersecting);
      },
      { threshold: 0, rootMargin: '0px 0px -45% 0px' }
    ).observe(footerEl);
  }

  // 2. Structural 12-col guide overlays
  qsa('[data-grid-lines]').forEach((sec) => {
    if (sec.querySelector(':scope > .section-grid')) return;
    const wrap = document.createElement('div');
    wrap.className = 'section-grid';
    wrap.setAttribute('aria-hidden', 'true');
    const frame = document.createElement('div');
    frame.className = 'section-grid__frame';
    for (let i = 0; i < 12; i++) {
      const col = document.createElement('span');
      col.className = 'section-grid__col';
      frame.appendChild(col);
    }
    wrap.appendChild(frame);
    sec.insertBefore(wrap, sec.firstChild);
  });

  // 3. Animated chevron -> arrow SVG inside .link-cta
  const SVG_NS = 'http://www.w3.org/2000/svg';
  qsa('.link-cta').forEach((btn) => {
    if (btn.querySelector('.link-cta__arrow')) return;
    const wrap = document.createElement('span');
    wrap.className = 'link-cta__arrow';
    wrap.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('fill', 'none');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M5.5 3.5L10 8L5.5 12.5');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.4');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
    wrap.appendChild(svg);
    btn.appendChild(wrap);
  });

  // 4. Load sequence & scroll reveals
  if (reduced) {
    nav?.classList.add('nav--logo-in');
    heroEl?.classList.add('hero--ready');
    qsa('.reveal, .h2, .statement').forEach((el) => el.classList.add('in-view'));
  } else {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        nav?.classList.add('nav--logo-in');
        setTimeout(() => heroEl?.classList.add('hero--ready'), 240);
      });
    });

    if ('IntersectionObserver' in window) {
      const revIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add('in-view');
            revIo.unobserve(e.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
      );
      qsa('.reveal, .h2, .statement').forEach((el) => revIo.observe(el));
    } else {
      qsa('.reveal, .h2, .statement').forEach((el) => el.classList.add('in-view'));
    }
  }

  // 5. Ember & silver gauge scroll trigger
  const gaugeEl = document.getElementById('scaling-gauge');
  if (gaugeEl) {
    if (reduced || !('IntersectionObserver' in window)) {
      gaugeEl.classList.add('gauge--in-view');
    } else {
      const gIo = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            gaugeEl.classList.add('gauge--in-view');
            gIo.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      gIo.observe(gaugeEl);
    }
  }

  // 6. Word-by-word scroll-lit statement
  const stmt = document.querySelector('[data-statement-scrub]');
  if (stmt) {
    const words = (stmt.textContent || '').trim().split(/\s+/);
    stmt.replaceChildren();
    const spans = words.map((w, idx) => {
      const sp = document.createElement('span');
      sp.className = 'statement__w';
      sp.textContent = idx < words.length - 1 ? `${w} ` : w;
      stmt.appendChild(sp);
      return sp;
    });

    const updateStatement = () => {
      if (reduced) {
        spans.forEach((s) => s.classList.add('is-lit'));
        return;
      }
      const r = stmt.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const prog = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / Math.max(220, vh * 0.55)));
      const litCount = Math.round(prog * spans.length);
      spans.forEach((s, i) => s.classList.toggle('is-lit', i < litCount));
    };
    window.addEventListener('scroll', rafThrottle(updateStatement), { passive: true });
    updateStatement();
  }

  // 7. Interactive square-dot canvas fields (Hero wafer + Footer dot cloud)
  function createDotField(canvas, opts) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    const PITCH = opts.pitch || 22;
    let dpr = 1;
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let pts = [];
    let px = -9999;
    let py = -9999;
    let gx = -9999;
    let gy = -9999;
    let hasPointer = false;
    let inView = true;
    const startTs = performance.now();

    function hash(n) {
      const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
      return x - Math.floor(x);
    }

    function resize() {
      const r = host.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      cols = Math.ceil(w / PITCH) + 1;
      rows = Math.ceil(h / PITCH) + 1;
      const offX = Math.round((w - (cols - 1) * PITCH) / 2);
      const offY = Math.round((h - (rows - 1) * PITCH) / 2);
      pts = [];
      let k = 0;
      for (let rr = 0; rr < rows; rr++) {
        for (let c = 0; c < cols; c++) {
          const x = offX + c * PITCH;
          const y = offY + rr * PITCH;
          const gate = opts.scatter && hash(k + 91) > 0.72 - (rr / rows) * 0.1 ? 0 : 1;
          pts.push({
            x,
            y,
            gate,
            spark: Math.pow(hash(k + 1), 2),
            ph: hash(k + 733) * Math.PI * 2,
            spd: 0.4 + 1.1 * hash(k + 4001),
            heat: 0,
            diag: (x / w + y / h) * 0.5,
          });
          k++;
        }
      }
    }

    function draw(now) {
      if (!w || !h) return;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const elapsed = now - startTs;
      const sweep = reduced ? 2 : Math.min(2, elapsed / 2200);
      const radiusSq = 210 * 210;
      ctx.fillStyle = '#ffffff';

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!p.gate) continue;
        p.heat *= 0.96;
        if (hasPointer) {
          const dx = p.x - gx;
          const dy = p.y - gy;
          const d2 = dx * dx + dy * dy;
          if (d2 < radiusSq) {
            const pr = 1 - Math.sqrt(d2) / 210;
            const target = pr * pr;
            if (target > p.heat) p.heat += (target - p.heat) * 0.14;
          }
        }
        if (!reduced && sweep < 1.3 && p.diag > sweep) continue;
        const tw =
          (0.5 + 0.5 * Math.sin(now * 0.0011 * p.spd + p.ph)) *
          (0.5 + 0.5 * Math.sin(now * 0.00058 * p.spd + p.ph * 2.1));
        const baseAlpha = (opts.baseAlpha || 0.05) + p.spark * 0.14 + tw * tw * 0.16 + p.heat * 0.65;
        const alpha = Math.min(0.95, baseAlpha);
        if (alpha <= 0.012) continue;
        const size = (opts.dotSize || 1.25) * (0.85 + p.spark * 0.4 + p.heat * 0.85);
        ctx.globalAlpha = alpha;
        ctx.fillRect(p.x - size, p.y - size, size * 2, size * 2);
      }
      ctx.restore();
    }

    function frame(now) {
      if (hasPointer) {
        gx += (px - gx) * 0.16;
        gy += (py - gy) * 0.16;
      }
      if (inView) draw(now);
      if (!reduced) requestAnimationFrame(frame);
    }

    window.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      const nx = e.clientX - r.left;
      const ny = e.clientY - r.top;
      if (!hasPointer) {
        gx = nx;
        gy = ny;
      }
      px = nx;
      py = ny;
      hasPointer = true;
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        inView = !!entries[0]?.isIntersecting;
      }).observe(canvas);
    }

    window.addEventListener('resize', resize);
    resize();
    draw(performance.now());
    if (!reduced) requestAnimationFrame(frame);
  }

  createDotField(document.getElementById('hero-field'), { pitch: 22, baseAlpha: 0.045, dotSize: 1.25 });
  createDotField(document.getElementById('footer-field'), { pitch: 20, baseAlpha: 0.04, dotSize: 1.2, scatter: true });

  // 8. Sticky 3-Tier Scale concentric canvas (#scale-canvas)
  const scaleSec = document.getElementById('scale');
  const scaleCanvas = document.getElementById('scale-canvas');
  const scaleTiers = qsa('#scale .scale__tier');
  let activeTier = 1;
  let scaleProgress = 0;

  function setTier(n) {
    activeTier = n;
    scaleTiers.forEach((t) => t.classList.toggle('is-active', Number(t.dataset.tier) === n));
  }

  scaleTiers.forEach((t) => {
    const activate = () => setTier(Number(t.dataset.tier) || 1);
    t.addEventListener('click', activate);
    t.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  if (scaleSec) {
    const updateScaleScroll = () => {
      const shell = scaleSec.querySelector('.scale-shell');
      if (!shell) return;
      const vh = window.innerHeight || 800;
      const total = Math.max(1, shell.offsetHeight - vh);
      const p = Math.min(1, Math.max(0, -shell.getBoundingClientRect().top / total));
      scaleProgress = p;
      const next = p < 0.34 ? 1 : p < 0.68 ? 2 : 3;
      setTier(next);
    };
    window.addEventListener('scroll', rafThrottle(updateScaleScroll), { passive: true });
    updateScaleScroll();
  }

  if (scaleCanvas && scaleCanvas.getContext) {
    const sctx = scaleCanvas.getContext('2d');
    let sw = 0;
    let sh = 0;
    let sdpr = 1;
    let sInView = true;

    function resizeScale() {
      const r = scaleCanvas.parentElement.getBoundingClientRect();
      sw = Math.max(1, r.width);
      sh = Math.max(1, r.height);
      sdpr = Math.min(window.devicePixelRatio || 1, 2);
      scaleCanvas.width = Math.round(sw * sdpr);
      scaleCanvas.height = Math.round(sh * sdpr);
    }

    function drawScale(now) {
      if (!sw || !sh) return;
      sctx.save();
      sctx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
      sctx.clearRect(0, 0, sw, sh);

      const cx = sw * 0.68;
      const cy = sh * 0.44;
      const t = reduced ? 0 : now * 0.00018;
      const baseR = Math.min(sw, sh) * 0.16;
      const rings = [1, 1.85, 2.85];

      rings.forEach((mul, idx) => {
        const tierNum = idx + 1;
        const r = baseR * mul * (1 + scaleProgress * 0.12);
        const isActive = activeTier === tierNum;
        sctx.beginPath();
        sctx.arc(cx, cy, r, 0, Math.PI * 2);
        sctx.strokeStyle = isActive ? 'rgba(255, 255, 255, 0.34)' : 'rgba(255, 255, 255, 0.08)';
        sctx.lineWidth = isActive ? 1.4 : 0.8;
        sctx.stroke();

        // Orbiting nodes on ring
        const nodeCount = 3 + idx * 2;
        for (let k = 0; k < nodeCount; k++) {
          const ang = t * (idx % 2 === 0 ? 1 : -0.7) + (k / nodeCount) * Math.PI * 2;
          const nx = cx + Math.cos(ang) * r;
          const ny = cy + Math.sin(ang) * r;
          sctx.fillStyle = isActive ? (k === 0 && tierNum === 3 ? '#ff6a28' : '#ffffff') : 'rgba(255,255,255,0.28)';
          sctx.beginPath();
          sctx.arc(nx, ny, isActive ? 3.2 : 2, 0, Math.PI * 2);
          sctx.fill();
        }
      });
      sctx.restore();
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        sInView = !!entries[0]?.isIntersecting;
      }).observe(scaleCanvas);
    }

    window.addEventListener('resize', resizeScale);
    resizeScale();
    drawScale(performance.now());
    if (!reduced) {
      const loopScale = (now) => {
        if (sInView) drawScale(now);
        requestAnimationFrame(loopScale);
      };
      requestAnimationFrame(loopScale);
    }
  }

  // 9. Wafer reticle schematic canvas in #lab
  const waferCanvas = document.getElementById('wafer-canvas');
  if (waferCanvas && waferCanvas.getContext) {
    const wctx = waferCanvas.getContext('2d');
    function drawWafer() {
      const r = waferCanvas.parentElement.getBoundingClientRect();
      const ww = Math.max(1, r.width);
      const wh = Math.max(1, r.height);
      const wdpr = Math.min(window.devicePixelRatio || 1, 2);
      waferCanvas.width = Math.round(ww * wdpr);
      waferCanvas.height = Math.round(wh * wdpr);
      wctx.save();
      wctx.setTransform(wdpr, 0, 0, wdpr, 0, 0);
      wctx.clearRect(0, 0, ww, wh);
      const cx = ww * 0.34;
      const cy = wh * 0.52;
      const rad = Math.min(ww, wh) * 0.42;

      wctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      wctx.lineWidth = 1;
      wctx.beginPath();
      wctx.arc(cx, cy, rad, 0, Math.PI * 2);
      wctx.stroke();

      const step = 34;
      wctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      for (let x = cx - rad; x <= cx + rad; x += step) {
        for (let y = cy - rad; y <= cy + rad; y += step) {
          if (Math.hypot(x - cx, y - cy) <= rad - step * 0.5) {
            wctx.strokeRect(x, y, step - 4, step - 4);
            if (Math.abs(x - cx) < step && Math.abs(y - cy) < step) {
              wctx.fillStyle = 'rgba(255, 106, 40, 0.28)';
              wctx.fillRect(x, y, step - 4, step - 4);
            }
          }
        }
      }
      wctx.restore();
    }
    window.addEventListener('resize', drawWafer);
    drawWafer();
  }

  // 10. Directory filtering (70 systems across 7 categories)
  const repoSearch = document.getElementById('repo-search');
  const filterBtns = qsa('.filter-btn');
  const liveOnlyBtn = document.getElementById('live-only-btn');
  const toggleGroupsBtn = document.getElementById('toggle-groups-btn');
  const dirEmpty = document.getElementById('dir-empty');
  const resetDirBtn = document.getElementById('reset-dir-filter');
  const visibleCountEl = document.getElementById('dir-visible-count');
  const starSearch = document.getElementById('star-search');
  const copyLlmsBtn = document.getElementById('copy-llms');

  let activeCat = 'all';
  let liveOnly = false;

  function applyDirectoryFilters() {
    const query = (repoSearch?.value || '').trim().toLowerCase();
    const groups = qsa('#directory-groups .dir-group');
    let totalVisible = 0;

    groups.forEach((group) => {
      const items = qsa('.dir-item', group);
      let groupVisible = 0;

      items.forEach((item) => {
        const catOk = activeCat === 'all' || item.dataset.cat === activeCat;
        const liveOk = !liveOnly || item.dataset.live === 'true';
        const hay = `${item.dataset.repo || ''} ${item.dataset.tags || ''} ${item.textContent || ''}`.toLowerCase();
        const searchOk = !query || hay.includes(query);
        const show = catOk && liveOk && searchOk;
        item.hidden = !show;
        if (show) groupVisible += 1;
      });

      group.hidden = groupVisible === 0;
      if (groupVisible > 0 && (query || activeCat !== 'all' || liveOnly)) {
        group.open = true;
      }
      const badge = group.querySelector('.group-count');
      if (badge) badge.textContent = `${groupVisible} ${groupVisible === 1 ? 'repo' : 'repos'}`;
      totalVisible += groupVisible;
    });

    if (visibleCountEl) visibleCountEl.textContent = `${totalVisible} shown`;
    if (dirEmpty) dirEmpty.hidden = totalVisible > 0;
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat || 'all';
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      applyDirectoryFilters();
    });
  });

  repoSearch?.addEventListener('input', applyDirectoryFilters);

  liveOnlyBtn?.addEventListener('click', () => {
    liveOnly = !liveOnly;
    liveOnlyBtn.setAttribute('aria-pressed', String(liveOnly));
    applyDirectoryFilters();
  });

  toggleGroupsBtn?.addEventListener('click', () => {
    const groups = qsa('#directory-groups .dir-group:not([hidden])');
    const anyOpen = groups.some((g) => g.open);
    groups.forEach((g) => {
      g.open = !anyOpen;
    });
    toggleGroupsBtn.textContent = anyOpen ? 'Expand All' : 'Collapse All';
  });

  resetDirBtn?.addEventListener('click', () => {
    activeCat = 'all';
    liveOnly = false;
    if (repoSearch) repoSearch.value = '';
    liveOnlyBtn?.setAttribute('aria-pressed', 'false');
    filterBtns.forEach((b) => {
      const on = b.dataset.cat === 'all';
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    applyDirectoryFilters();
  });

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA';
    if (e.key === 'Escape' && document.activeElement === repoSearch) {
      repoSearch.value = '';
      applyDirectoryFilters();
      repoSearch.blur();
      return;
    }
    if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
      if (!repoSearch) return;
      e.preventDefault();
      document.getElementById('directory')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      setTimeout(() => repoSearch.focus({ preventScroll: true }), 180);
    }
  });

  starSearch?.addEventListener('input', () => {
    const q = starSearch.value.trim().toLowerCase();
    qsa('#stars-grid .star-card').forEach((card) => {
      card.hidden = Boolean(q && !(card.textContent || '').toLowerCase().includes(q));
    });
  });

  copyLlmsBtn?.addEventListener('click', async () => {
    const orig = 'curl -fsSL https://ridlo.id/llms.txt';
    try {
      await navigator.clipboard.writeText(orig);
      copyLlmsBtn.textContent = 'Copied to clipboard';
    } catch {
      copyLlmsBtn.textContent = 'ridlo.id/llms.txt';
    }
    setTimeout(() => {
      copyLlmsBtn.textContent = orig;
    }, 1800);
  });

  // 11. Live Sync (6s timeout, safe DOM APIs only, https:// validated)
  async function fetchWithTimeout(url, ms = 6000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      const res = await fetch(url, { signal: controller.signal });
      return res.ok ? res : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function syncStarListsFromReadme() {
    const res = await fetchWithTimeout('https://raw.githubusercontent.com/ridloabelian/ridloabelian/main/README.md');
    if (!res) return;
    const md = await res.text();

    const rowRegex = /lists\/([a-z0-9-]+)\)\s*\|\s*`(\d+)`/g;
    const parsedCounts = new Map();
    let maxCount = 1;
    let totalSum = 0;
    let m;
    while ((m = rowRegex.exec(md)) !== null) {
      const count = Number.parseInt(m[2], 10);
      parsedCounts.set(m[1], count);
      totalSum += count;
      if (count > maxCount) maxCount = count;
    }

    const badgeMatch = md.match(/Star_Lists-(\d+)_Lists_(?:%C2%B7|[·_-])+([\d,]+(?:%2C\d+)*)(?:%E2%98%85|★)/);
    let listsCount = badgeMatch ? badgeMatch[1] : null;
    let totalStars = badgeMatch ? decodeURIComponent(badgeMatch[2]) : null;
    if ((!listsCount || !totalStars) && parsedCounts.size > 0) {
      listsCount = String(parsedCounts.size);
      totalStars = totalSum.toLocaleString('en-US');
    }

    if (listsCount && totalStars) {
      qsa('[data-gh="lists"]').forEach((el) => (el.textContent = listsCount));
      qsa('[data-gh="stars"]').forEach((el) => (el.textContent = `${totalStars}★`));
      const headingEl = document.querySelector('[data-star-heading]');
      if (headingEl) headingEl.textContent = `${listsCount} Star Lists · ${totalStars}★`;
    }

    if (parsedCounts.size > 0) {
      qsa('#stars-grid .star-card').forEach((card) => {
        const slug = card.dataset.listSlug;
        if (slug && parsedCounts.has(slug)) {
          const count = parsedCounts.get(slug);
          const countEl = card.querySelector('[data-list-count]');
          if (countEl) countEl.textContent = String(count);
          card.style.setProperty('--bar-pct', `${Math.max(5, Math.round((count / maxCount) * 100))}%`);
        }
      });
    }
  }

  async function syncGitHubApi() {
    const [userRes, reposRes] = await Promise.all([
      fetchWithTimeout('https://api.github.com/users/ridloabelian'),
      fetchWithTimeout('https://api.github.com/users/ridloabelian/repos?per_page=100&sort=pushed'),
    ]);

    if (userRes) {
      const user = await userRes.json();
      if (typeof user.public_repos === 'number') {
        qsa('[data-gh="repos"]').forEach((el) => (el.textContent = String(user.public_repos)));
      }
    }

    if (!reposRes) return;
    const repos = await reposRes.json();
    if (!Array.isArray(repos)) return;

    const active = repos.filter((r) => !r.fork && !r.archived);
    const summaryEl = document.getElementById('gh-repo-summary');
    if (summaryEl) summaryEl.textContent = `${active.length} ACTIVE · ${repos.length} PUBLIC`;

    const pushList = document.getElementById('recent-pushes');
    if (pushList && active.length > 0) {
      pushList.replaceChildren(
        ...active.slice(0, 5).map((repo) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = typeof repo.html_url === 'string' && repo.html_url.startsWith('https://') ? repo.html_url : '#';
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          const code = document.createElement('code');
          code.textContent = repo.name;
          const span = document.createElement('span');
          const lang = repo.language || 'Markdown';
          const desc = (repo.description || '').slice(0, 48);
          span.textContent = desc ? `${lang} · ${desc}` : lang;
          a.append(code, span);
          li.appendChild(a);
          return li;
        })
      );
    }

    const known = new Set();
    qsa('#directory-groups .dir-item').forEach((card) => {
      if (card.dataset.repo) known.add(card.dataset.repo);
    });

    const repoMap = new Map(active.map((r) => [r.name, r]));
    qsa('#directory-groups .dir-item').forEach((card) => {
      const info = repoMap.get(card.dataset.repo);
      if (info && info.stargazers_count > 0 && !card.querySelector('.star-chip')) {
        const top = card.querySelector('.dir-top');
        const chip = document.createElement('span');
        chip.className = 'stack-tag star-chip';
        chip.textContent = `★ ${info.stargazers_count}`;
        let badges = top?.querySelector('.dir-badges');
        if (!badges && top) {
          badges = document.createElement('div');
          badges.className = 'dir-badges';
          top.appendChild(badges);
        }
        badges?.appendChild(chip);
      }
    });

    const extraRepos = active.filter(
      (r) => !known.has(r.name) && r.name !== 'ridloabelian' && r.name !== 'ridloabelian.github.io' && r.description
    );
    const groupsRoot = document.getElementById('directory-groups');
    if (groupsRoot && extraRepos.length > 0 && !document.getElementById('dir-dynamic')) {
      const details = document.createElement('details');
      details.className = 'dir-group';
      details.id = 'dir-dynamic';
      details.open = true;

      const summary = document.createElement('summary');
      const titleSpan = document.createElement('span');
      titleSpan.textContent = '🆕 Additional Public Repositories (@ridloabelian)';
      const countCode = document.createElement('code');
      countCode.className = 'group-count';
      countCode.textContent = `${extraRepos.length} repos`;
      summary.append(titleSpan, countCode);

      const grid = document.createElement('div');
      grid.className = 'dir-grid';

      extraRepos.forEach((r) => {
        const hasLiveUrl = typeof r.homepage === 'string' && r.homepage.startsWith('https://');
        const card = document.createElement('article');
        card.className = 'dir-item';
        card.dataset.cat = 'agentic';
        card.dataset.repo = r.name;
        card.dataset.live = hasLiveUrl ? 'true' : 'false';
        card.dataset.tags = `${r.language || ''} ${r.description || ''}`;

        const top = document.createElement('div');
        top.className = 'dir-top';
        const link = document.createElement('a');
        link.href = typeof r.html_url === 'string' && r.html_url.startsWith('https://') ? r.html_url : '#';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = r.name;

        const badges = document.createElement('div');
        badges.className = 'dir-badges';
        if (hasLiveUrl) {
          const live = document.createElement('a');
          live.className = 'live-tag';
          live.href = r.homepage;
          live.target = '_blank';
          live.rel = 'noopener noreferrer';
          live.textContent = 'Live';
          badges.appendChild(live);
        }
        const lang = document.createElement('span');
        lang.className = 'stack-tag';
        lang.textContent = r.language || 'Open Source';
        badges.appendChild(lang);
        top.append(link, badges);

        const p = document.createElement('p');
        p.textContent = r.description;
        card.append(top, p);
        grid.appendChild(card);
      });

      details.append(summary, grid);
      groupsRoot.appendChild(details);
      applyDirectoryFilters();
    }
  }

  async function syncSecondBrain() {
    const res = await fetchWithTimeout('https://ridlo.id/api/brain.json');
    if (!res) return;
    const data = await res.json();
    const stats = data.stats || {};
    const map = {
      notes: stats.atomicNotes,
      essays: stats.essays,
      ventures: stats.ventures,
      edges: stats.connections,
    };
    Object.entries(map).forEach(([k, v]) => {
      if (typeof v === 'number') {
        qsa(`[data-stat="${k}"]`).forEach((el) => (el.textContent = String(v)));
      }
    });
    if (typeof stats.connections === 'number') {
      qsa('[data-stat="edges-label"]').forEach((el) => (el.textContent = `${stats.connections} Edges`));
    }

    const syncStatus = document.getElementById('sync-status');
    if (syncStatus) syncStatus.textContent = 'LIVE · GITHUB × RIDLO.ID';

    const streamEl = document.getElementById('brain-stream');
    const kg = data.knowledgeGraph || {};
    const notes = Array.isArray(kg.notes) ? kg.notes : [];
    const essays = Array.isArray(kg.essays) ? kg.essays : [];

    if (streamEl && (notes.length || essays.length)) {
      const items = [];
      notes.slice(0, 1).forEach((n) => {
        items.push({
          tag: n.noteId || 'ZK',
          title: n.title || n.slug,
          url: n.url,
          badge: (n.stage || 'note').toUpperCase(),
        });
      });
      essays.slice(0, 3).forEach((e) => {
        const tag = Array.isArray(e.tags) && e.tags[0] ? e.tags[0].replace(/-/g, ' ') : 'essay';
        items.push({
          tag: 'ESSAY',
          title: e.title || e.slug,
          url: e.url,
          badge: tag.toUpperCase(),
        });
      });

      const valid = items.filter((it) => typeof it.url === 'string' && it.url.startsWith('https://'));
      if (valid.length >= 3) {
        streamEl.replaceChildren(
          ...valid.map((item) => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = item.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            const t = document.createElement('time');
            t.textContent = item.tag;
            const s = document.createElement('span');
            s.textContent = item.title;
            const b = document.createElement('b');
            b.textContent = item.badge;
            a.append(t, s, b);
            li.appendChild(a);
            return li;
          })
        );
      }
    }
  }

  syncStarListsFromReadme();
  syncGitHubApi();
  syncSecondBrain();
})();
