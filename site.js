(() => {
  const root = document.documentElement;
  const header = document.querySelector('#site-header');
  const themeToggle = document.querySelector('#theme-toggle');
  const menuToggle = document.querySelector('#menu-toggle');
  const primaryNav = document.querySelector('#primary-nav');
  const scrollProgress = document.querySelector('#scroll-progress');
  const copyBtn = document.querySelector('#copy-llms');
  const jumpSearch = document.querySelector('#jump-search');
  const repoSearch = document.querySelector('#repo-search');
  const starSearch = document.querySelector('#star-search');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function syncThemeImages(theme) {
    document.querySelectorAll('img.theme-img').forEach((img) => {
      const target = theme === 'light' ? img.dataset.lightSrc : img.dataset.darkSrc;
      if (target && img.getAttribute('src') !== target) {
        img.setAttribute('src', target);
      }
    });
  }

  document.querySelectorAll('img.theme-img').forEach((img) => {
    img.addEventListener('error', () => {
      const box = img.closest('.gh-card, .snake-card');
      if (box) box.classList.add('img-fallback');
    });
  });

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('ra-theme', next);
    } catch {}
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = next === 'light' ? '#fafafa' : '#09090b';
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(next === 'light'));
    syncThemeImages(next);
  }

  if (themeToggle) {
    applyTheme(root.dataset.theme || 'dark');
    themeToggle.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
    });
  } else {
    syncThemeImages(root.dataset.theme || 'dark');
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
  }

  function focusRepoSearch() {
    if (!repoSearch) return;
    document.querySelector('#directory')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    setTimeout(() => repoSearch.focus({ preventScroll: true }), 180);
  }

  if (jumpSearch) {
    jumpSearch.addEventListener('click', focusRepoSearch);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      return;
    }
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';
    if ((e.key === '/' && !isTyping) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      focusRepoSearch();
    }
  });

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
    let px = 0;
    let py = 0;
    document.addEventListener(
      'pointermove',
      (e) => {
        const card = e.target?.closest?.('.card-spot');
        if (!card) return;
        activeCard = card;
        px = e.clientX;
        py = e.clientY;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            if (!activeCard) return;
            const rect = activeCard.getBoundingClientRect();
            activeCard.style.setProperty('--spot-x', `${Math.round(px - rect.left)}px`);
            activeCard.style.setProperty('--spot-y', `${Math.round(py - rect.top)}px`);
          });
        }
      },
      { passive: true }
    );
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('curl -fsSL https://ridlo.id/llms.txt');
        copyBtn.textContent = 'Copied ✓';
      } catch {
        copyBtn.textContent = 'ridlo.id/llms.txt';
      }
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
      }, 1800);
    });
  }

  // Hero 5-line role rotator
  const rotatorEl = document.querySelector('#role-rotator');
  if (rotatorEl && !reduceMotion) {
    const roles = (rotatorEl.dataset.roles || '').split('|').filter(Boolean);
    let idx = 0;
    if (roles.length > 1) {
      setInterval(() => {
        idx = (idx + 1) % roles.length;
        rotatorEl.classList.add('fading');
        setTimeout(() => {
          rotatorEl.textContent = roles[idx];
          rotatorEl.classList.remove('fading');
        }, 200);
      }, 3400);
    }
  }

  // Repository directory filtering (search + category + live-only + collapse/expand)
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const liveOnlyBtn = document.querySelector('#live-only-btn');
  const toggleGroupsBtn = document.querySelector('#toggle-groups-btn');
  const dirEmpty = document.querySelector('#dir-empty');
  const resetDirBtn = document.querySelector('#reset-dir-filter');
  const visibleCountEl = document.querySelector('#dir-visible-count');
  let activeCat = 'all';
  let liveOnly = false;

  function applyDirectoryFilters() {
    const query = (repoSearch?.value || '').trim().toLowerCase();
    const groups = Array.from(document.querySelectorAll('#directory-groups .dir-group'));
    let totalVisible = 0;

    groups.forEach((group) => {
      const items = Array.from(group.querySelectorAll('.dir-item'));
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
      const countBadge = group.querySelector('.group-count');
      if (countBadge) {
        countBadge.textContent = `${groupVisible} ${groupVisible === 1 ? 'repo' : 'repos'}`;
      }
      totalVisible += groupVisible;
    });

    if (visibleCountEl) visibleCountEl.textContent = `${totalVisible} shown`;
    if (dirEmpty) dirEmpty.hidden = totalVisible > 0;
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat || 'all';
      filterButtons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      applyDirectoryFilters();
    });
  });

  if (repoSearch) repoSearch.addEventListener('input', applyDirectoryFilters);

  if (liveOnlyBtn) {
    liveOnlyBtn.addEventListener('click', () => {
      liveOnly = !liveOnly;
      liveOnlyBtn.setAttribute('aria-pressed', String(liveOnly));
      applyDirectoryFilters();
    });
  }

  if (toggleGroupsBtn) {
    toggleGroupsBtn.addEventListener('click', () => {
      const groups = Array.from(document.querySelectorAll('#directory-groups .dir-group:not([hidden])'));
      const anyOpen = groups.some((g) => g.open);
      groups.forEach((g) => {
        g.open = !anyOpen;
      });
      toggleGroupsBtn.textContent = anyOpen ? 'Expand All' : 'Collapse All';
    });
  }

  if (resetDirBtn) {
    resetDirBtn.addEventListener('click', () => {
      activeCat = 'all';
      liveOnly = false;
      if (repoSearch) repoSearch.value = '';
      if (liveOnlyBtn) liveOnlyBtn.setAttribute('aria-pressed', 'false');
      filterButtons.forEach((b) => {
        const on = b.dataset.cat === 'all';
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      applyDirectoryFilters();
    });
  }

  // Star Lists quick filter
  if (starSearch) {
    starSearch.addEventListener('input', () => {
      const q = starSearch.value.trim().toLowerCase();
      document.querySelectorAll('#stars-grid .star-card').forEach((card) => {
        card.hidden = Boolean(q && !(card.textContent || '').toLowerCase().includes(q));
      });
    });
  }

  // Hero Graph Canvas (18 real @ridloabelian repos & orgs)
  const canvas = document.querySelector('#hero-graph');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const nodesDef = [
      { label: '@ridloabelian', kind: 'venture', r: 6.5 },
      { label: 'saif-agent', kind: 'infra', r: 5.5 },
      { label: 'edge-anything', kind: 'infra', r: 5 },
      { label: 'waflare', kind: 'infra', r: 5.2 },
      { label: 'ghadhul-bashar', kind: 'sharia', r: 5 },
      { label: 'agent-spend-kit', kind: 'infra', r: 4.6 },
      { label: 'mcp-ssh-server', kind: 'infra', r: 4.6 },
      { label: 'waqf-dao', kind: 'sharia', r: 5.2 },
      { label: 'waqf-odoo-modules', kind: 'venture', r: 5 },
      { label: '@amalproduktif', kind: 'venture', r: 5 },
      { label: '@ANI', kind: 'venture', r: 4.8 },
      { label: 'trading-sop-rag', kind: 'note', r: 4.6 },
      { label: 'awesome-rp0-id', kind: 'note', r: 4.6 },
      { label: 'ridlo.id', kind: 'venture', r: 5.5 },
      { label: 'odoo-ai-copilot', kind: 'venture', r: 4.4 },
      { label: 'agent-undo', kind: 'infra', r: 4.4 },
      { label: 'warm-crm', kind: 'note', r: 4.3 },
      { label: 'lambung-kapal', kind: 'note', r: 4.3 },
    ];
    const links = [
      [0, 1], [0, 2], [0, 3], [0, 4], [0, 7], [0, 8], [0, 13],
      [1, 5], [1, 6], [1, 15], [2, 3], [2, 12], [5, 15],
      [7, 10], [8, 9], [8, 10], [8, 14], [9, 13], [11, 17], [13, 16], [13, 12],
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
      points = nodesDef.map((n, i) => {
        const angle = (i / nodesDef.length) * Math.PI * 2;
        const rx = w * (0.2 + (i % 3) * 0.085);
        const ry = h * (0.2 + ((i + 1) % 3) * 0.085);
        return {
          ...n,
          x: i === 0 ? w * 0.5 : w * 0.5 + Math.cos(angle) * rx,
          y: i === 0 ? h * 0.5 : h * 0.5 + Math.sin(angle) * ry,
          vx: (Math.random() - 0.5) * 0.14,
          vy: (Math.random() - 0.5) * 0.14,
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
          ? isLight ? 'rgba(5, 150, 105, 0.55)' : 'rgba(16, 185, 129, 0.55)'
          : isLight ? 'rgba(9, 9, 11, 0.12)' : 'rgba(255, 255, 255, 0.12)';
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
          if (p.y < 22 || p.y > h - 22) p.vy *= -1;
        }
        const isHover = idx === hoverIdx;
        ctx.fillStyle = palette[p.kind];
        ctx.beginPath();
        ctx.arc(p.x, p.y, isHover ? p.r + 2.5 : p.r, 0, Math.PI * 2);
        ctx.fill();

        if (idx === 0 || isHover || p.r >= 5.1) {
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

  // Helper for safe fetch with timeout
  async function fetchWithTimeout(url, ms = 6000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return null;
      return res;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  // 1. Live sync Curated Star Lists from github.com/ridloabelian README.md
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
      const listsEl = document.querySelector('[data-gh="lists"]');
      const starsEl = document.querySelector('[data-gh="stars"]');
      const summaryEl = document.querySelector('[data-star-summary]');
      const shortEl = document.querySelector('[data-star-short]');
      const headingEl = document.querySelector('[data-star-heading]');
      if (listsEl) listsEl.textContent = listsCount;
      if (starsEl) starsEl.textContent = `${totalStars}★`;
      if (summaryEl) summaryEl.textContent = `Star Lists · ${listsCount} Lists · ${totalStars}★`;
      if (shortEl) shortEl.textContent = `${listsCount} Star Lists (${totalStars}★)`;
      if (headingEl) headingEl.textContent = `${listsCount} Star Lists · ${totalStars}★`;
    }

    if (parsedCounts.size > 0) {
      document.querySelectorAll('#stars-grid .star-card').forEach((card) => {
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

  // 2. Live sync GitHub public repos, languages & recent pushes
  async function syncGitHubApi() {
    const [userRes, reposRes] = await Promise.all([
      fetchWithTimeout('https://api.github.com/users/ridloabelian'),
      fetchWithTimeout('https://api.github.com/users/ridloabelian/repos?per_page=100&sort=pushed'),
    ]);

    if (userRes) {
      const user = await userRes.json();
      const repoCountEl = document.querySelector('[data-gh="repos"]');
      if (repoCountEl && typeof user.public_repos === 'number') {
        repoCountEl.textContent = String(user.public_repos);
      }
    }

    if (!reposRes) return;
    const repos = await reposRes.json();
    if (!Array.isArray(repos)) return;

    const active = repos.filter((r) => !r.fork && !r.archived);
    const summaryEl = document.querySelector('#gh-repo-summary');
    if (summaryEl) {
      summaryEl.textContent = `${active.length} ACTIVE · ${repos.length} PUBLIC`;
    }

    // Populate recent pushes list safely
    const pushList = document.querySelector('#recent-pushes');
    if (pushList && active.length > 0) {
      pushList.replaceChildren(
        ...active.slice(0, 5).map((repo) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = typeof repo.html_url === 'string' && repo.html_url.startsWith('https://') ? repo.html_url : '#';
          a.target = '_blank';
          a.rel = 'noopener';

          const code = document.createElement('code');
          code.textContent = repo.name;

          const span = document.createElement('span');
          const lang = repo.language || 'Markdown';
          const desc = (repo.description || '').slice(0, 44);
          span.textContent = desc ? `${lang} · ${desc}` : lang;

          a.append(code, span);
          li.appendChild(a);
          return li;
        })
      );
    }

    // Update language bar & legend dynamically
    const langCounts = new Map();
    active.forEach((r) => {
      if (!r.language) return;
      langCounts.set(r.language, (langCounts.get(r.language) || 0) + 1);
    });
    const langTotal = Array.from(langCounts.values()).reduce((a, b) => a + b, 0);
    const langColors = {
      TypeScript: '#3178c6',
      Python: '#3572A5',
      JavaScript: '#f1e05a',
      Rust: '#dea584',
      Go: '#00ADD8',
      Solidity: '#a78bfa',
      Ruby: '#cc342d',
      Shell: '#89e051',
      HTML: '#e34c26',
    };
    const langBar = document.querySelector('#lang-bar');
    const langLegend = document.querySelector('#lang-legend');
    if (langBar && langLegend && langTotal > 0) {
      const sorted = Array.from(langCounts.entries()).sort((a, b) => b[1] - a[1]);
      const top = sorted.slice(0, 5);
      const restCount = sorted.slice(5).reduce((sum, [, c]) => sum + c, 0);
      if (restCount > 0) top.push(['Other', restCount]);

      langBar.replaceChildren(
        ...top.map(([name, cnt]) => {
          const seg = document.createElement('span');
          seg.style.width = `${Math.max(3, (cnt / langTotal) * 100).toFixed(1)}%`;
          seg.style.background = langColors[name] || '#10b981';
          seg.title = `${name}: ${cnt} repos`;
          return seg;
        })
      );

      langLegend.replaceChildren(
        ...top.map(([name, cnt]) => {
          const item = document.createElement('span');
          const dot = document.createElement('i');
          dot.style.background = langColors[name] || '#10b981';
          item.append(dot, document.createTextNode(`${name} (${cnt})`));
          return item;
        })
      );
    }

    // Enrich existing directory items with star badges & append newly shipped public repos
    const known = new Set();
    document.querySelectorAll('#directory-groups .dir-item').forEach((card) => {
      if (card.dataset.repo) known.add(card.dataset.repo);
    });

    const repoMap = new Map(active.map((r) => [r.name, r]));
    document.querySelectorAll('#directory-groups .dir-item').forEach((card) => {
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
          const existingTag = top.querySelector('.stack-tag');
          if (existingTag) badges.appendChild(existingTag);
          top.appendChild(badges);
        }
        if (badges) badges.appendChild(chip);
      }
    });

    const extraRepos = active.filter(
      (r) => !known.has(r.name) && r.name !== 'ridloabelian' && r.name !== 'ridloabelian.github.io' && r.description
    );
    const groupsRoot = document.querySelector('#directory-groups');
    if (groupsRoot && extraRepos.length > 0 && !document.querySelector('#dir-dynamic')) {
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
        const card = document.createElement('article');
        card.className = 'dir-item card-spot';
        card.dataset.cat = 'agentic';
        card.dataset.repo = r.name;
        card.dataset.live = r.homepage ? 'true' : 'false';
        card.dataset.tags = `${r.language || ''} ${r.description || ''}`;

        const top = document.createElement('div');
        top.className = 'dir-top';
        const link = document.createElement('a');
        link.href = typeof r.html_url === 'string' && r.html_url.startsWith('https://') ? r.html_url : '#';
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = `${r.name} ↗`;

        const badges = document.createElement('div');
        badges.className = 'dir-badges';
        if (r.homepage && r.homepage.startsWith('https://')) {
          const live = document.createElement('a');
          live.className = 'live-tag';
          live.href = r.homepage;
          live.target = '_blank';
          live.rel = 'noopener';
          live.textContent = 'Live ↗';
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

  // 3. Live sync Second Brain counts & latest syntheses from ridlo.id
  async function syncSecondBrain() {
    const res = await fetchWithTimeout('https://ridlo.id/api/brain.json');
    if (!res) return;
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
        document.querySelectorAll(`[data-stat="${key}"]`).forEach((el) => {
          el.textContent = String(val);
        });
      }
    });

    const syncBadge = document.querySelector('#sync-badge');
    if (syncBadge) syncBadge.textContent = 'LIVE · GITHUB × RIDLO.ID';

    const streamEl = document.querySelector('#brain-stream');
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
            a.rel = 'noopener';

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
