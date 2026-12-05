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
  const starEmpty = document.querySelector('#star-empty');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let redrawHeroCanvas = null;

  function isSafeHttpsUrl(url) {
    return typeof url === 'string' && url.startsWith('https://');
  }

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
    if (redrawHeroCanvas) redrawHeroCanvas();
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

  function syncToggleGroupsLabel() {
    if (!toggleGroupsBtn) return;
    const visibleGroups = Array.from(document.querySelectorAll('#directory-groups .dir-group:not([hidden])'));
    const anyOpen = visibleGroups.some((g) => g.open);
    toggleGroupsBtn.textContent = anyOpen ? 'Collapse All' : 'Expand All';
  }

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
        const unit = group.dataset.group === 'islamic' ? ['system', 'systems'] : ['repo', 'repos'];
        countBadge.textContent = `${groupVisible} ${groupVisible === 1 ? unit[0] : unit[1]}`;
      }
      totalVisible += groupVisible;
    });

    if (visibleCountEl) visibleCountEl.textContent = `${totalVisible} shown`;
    if (dirEmpty) dirEmpty.hidden = totalVisible > 0;
    syncToggleGroupsLabel();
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
      syncToggleGroupsLabel();
    });
  }

  document.querySelectorAll('#directory-groups .dir-group').forEach((g) => {
    g.addEventListener('toggle', syncToggleGroupsLabel);
  });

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

  // Hugging Face Open AI Lab filtering (search + kind tabs)
  const hfSearch = document.querySelector('#hf-search');
  const hfFilterButtons = Array.from(document.querySelectorAll('.hf-filter-btn'));
  const hfVisibleCountEl = document.querySelector('#hf-visible-count');
  const hfEmpty = document.querySelector('#hf-empty');
  const resetHfBtn = document.querySelector('#reset-hf-filter');
  let activeHfKind = 'all';

  function applyHfFilters() {
    const query = (hfSearch?.value || '').trim().toLowerCase();
    const cards = Array.from(document.querySelectorAll('#hf-grid .hf-card'));
    let visible = 0;

    cards.forEach((card) => {
      const kindOk = activeHfKind === 'all' || card.dataset.hfKind === activeHfKind;
      const hay = `${card.dataset.hfId || ''} ${card.dataset.tags || ''} ${card.textContent || ''}`.toLowerCase();
      const searchOk = !query || hay.includes(query);
      const show = kindOk && searchOk;
      card.hidden = !show;
      if (show) visible += 1;
    });

    if (hfVisibleCountEl) hfVisibleCountEl.textContent = `${visible} shown`;
    if (hfEmpty) hfEmpty.hidden = visible > 0;
  }

  hfFilterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeHfKind = btn.dataset.hfKind || 'all';
      hfFilterButtons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      applyHfFilters();
    });
  });

  if (hfSearch) hfSearch.addEventListener('input', applyHfFilters);

  if (resetHfBtn) {
    resetHfBtn.addEventListener('click', () => {
      activeHfKind = 'all';
      if (hfSearch) hfSearch.value = '';
      hfFilterButtons.forEach((b) => {
        const on = b.dataset.hfKind === 'all';
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      applyHfFilters();
    });
  }

  // Star Lists quick filter
  if (starSearch) {
    starSearch.addEventListener('input', () => {
      const q = starSearch.value.trim().toLowerCase();
      let visible = 0;
      document.querySelectorAll('#stars-grid .star-card').forEach((card) => {
        const hide = Boolean(q && !(card.textContent || '').toLowerCase().includes(q));
        card.hidden = hide;
        if (!hide) visible += 1;
      });
      if (starEmpty) starEmpty.hidden = visible > 0;
    });
  }

  // Hero Graph Canvas (20 real @ridloabelian repos, orgs, and HF AI Lab hubs)
  const canvas = document.querySelector('#hero-graph');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const nodesDef = [
      { label: '@ridloabelian', kind: 'venture', r: 6.5, href: 'https://github.com/ridloabelian' },
      { label: 'saif-agent', kind: 'infra', r: 5.4, href: 'https://github.com/ridloabelian/saif-agent' },
      { label: 'saif-bot', kind: 'infra', r: 5.1, href: 'https://github.com/ridloabelian/saif-bot' },
      { label: 'edge-anything', kind: 'infra', r: 5.0, href: 'https://github.com/ridloabelian/edge-anything' },
      { label: 'waflare', kind: 'infra', r: 5.2, href: 'https://ridlo.id/waflare' },
      { label: 'ghadhul-bashar', kind: 'sharia', r: 5.1, href: 'https://ridloabelian.github.io/ghadhul-bashar/' },
      { label: 'dalil-guard', kind: 'sharia', r: 5.1, href: 'https://github.com/ridloabelian/dalil-guard' },
      { label: 'quran.uno', kind: 'sharia', r: 5.2, href: 'https://quran.uno' },
      { label: 'HF AI Lab', kind: 'hf', r: 5.6, href: '#ai-lab' },
      { label: 'agent-spend-kit', kind: 'infra', r: 4.5, href: 'https://github.com/ridloabelian/agent-spend-kit' },
      { label: 'mcp-ssh-server', kind: 'infra', r: 4.5, href: 'https://github.com/ridloabelian/mcp-ssh-server' },
      { label: 'waqf-dao', kind: 'sharia', r: 5.1, href: 'https://waqf-dao-explorer.pages.dev' },
      { label: 'waqf-odoo', kind: 'venture', r: 4.9, href: 'https://github.com/ridloabelian/waqf-odoo-modules' },
      { label: '@amalproduktif', kind: 'venture', r: 4.8, href: 'https://github.com/amalproduktif' },
      { label: '@asosiasinazhir', kind: 'venture', r: 4.7, href: 'https://github.com/asosiasinazhir' },
      { label: 'trading-sop-rag', kind: 'note', r: 4.5, href: 'https://github.com/ridloabelian/trading-sop-rag' },
      { label: 'awesome-rp0-id', kind: 'note', r: 4.5, href: 'https://github.com/ridloabelian/awesome-rp0-id' },
      { label: 'ridlo.id', kind: 'venture', r: 5.5, href: 'https://ridlo.id' },
      { label: 'fiqh-muashir', kind: 'sharia', r: 4.5, href: 'https://github.com/ridloabelian/fiqh-muashir' },
      { label: 'agent-undo', kind: 'infra', r: 4.4, href: 'https://github.com/ridloabelian/agent-undo' },
    ];
    const links = [
      [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 11], [0, 12], [0, 17],
      [1, 2], [1, 9], [1, 10], [1, 19], [2, 10], [3, 4], [3, 16], [5, 8], [6, 8], [6, 18], [7, 8], [7, 11],
      [8, 17], [8, 18], [9, 19], [11, 14], [12, 13], [12, 14], [13, 17], [15, 17], [16, 17],
    ];
    const palette = {
      venture: '#10b981',
      note: '#e5c158',
      infra: '#60a5fa',
      sharia: '#a78bfa',
      hf: '#f5b942',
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

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const idx = points.findIndex((p) => Math.hypot(p.x - px, p.y - py) < p.r + 12);
      if (idx < 0) return;
      const target = points[idx].href;
      if (!target) return;
      if (target.startsWith('#')) {
        document.querySelector(target)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      } else if (isSafeHttpsUrl(target)) {
        window.open(target, '_blank', 'noopener,noreferrer');
      }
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

    redrawHeroCanvas = () => {
      if (reduceMotion) draw();
    };
    window.addEventListener('resize', () => {
      layout();
      if (reduceMotion) draw();
    });
    layout();
    draw();
  }

  // Live telemetry helpers
  const syncSources = { gh: false, hf: false, brain: false };
  function markSynced(source) {
    syncSources[source] = true;
    const syncBadge = document.querySelector('#sync-badge');
    if (!syncBadge) return;
    const active = [];
    if (syncSources.gh) active.push('GH');
    if (syncSources.hf) active.push('HF');
    if (syncSources.brain) active.push('RIDLO.ID');
    if (active.length > 0) {
      syncBadge.textContent = `LIVE · ${active.join(' × ')}`;
    }
  }

  async function fetchWithTimeout(url, ms = 6500) {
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

  function inferRepoCategory(repo) {
    const text = `${repo.name || ''} ${repo.description || ''}`.toLowerCase();
    if (/odoo|nazhir-reach/.test(text)) return 'erp';
    if (/dalil|shamela|fiqh|turath|quran/.test(text)) return 'islamic';
    if (/trading|macro|fx44|pinescript|lambung-kapal|shariah-brain/.test(text)) return 'quant';
    if (/waqf-dao|waqf-chain|shariah-defi|nazhir\.id|conviq|fwp\.or\.id|warm-crm|throwaway-event/.test(text)) return 'web3';
    if (/awesome-(rp0|cloudflare|oracle|google|supabase|telegram|huggingface|local|meta)/.test(text)) return 'rp0';
    return 'agentic';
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
      const navStarsEl = document.querySelector('[data-nav-stars]');
      if (listsEl) listsEl.textContent = listsCount;
      if (starsEl) starsEl.textContent = `${totalStars}★`;
      if (summaryEl) summaryEl.textContent = `Star Lists · ${listsCount} Lists · ${totalStars}★`;
      if (shortEl) shortEl.textContent = `${listsCount} Star Lists (${totalStars}★)`;
      if (headingEl) headingEl.textContent = `${listsCount} Star Lists · ${totalStars}★`;
      if (navStarsEl) navStarsEl.textContent = `${totalStars}★ Lists`;
    }

    const starsGrid = document.querySelector('#stars-grid');
    if (starsGrid && parsedCounts.size > 0) {
      const cards = Array.from(starsGrid.querySelectorAll('.star-card'));
      cards.forEach((card) => {
        const slug = card.dataset.listSlug;
        if (slug && parsedCounts.has(slug)) {
          const count = parsedCounts.get(slug);
          const countEl = card.querySelector('[data-list-count]');
          if (countEl) countEl.textContent = String(count);
          card.style.setProperty('--bar-pct', `${Math.max(5, Math.round((count / maxCount) * 100))}%`);
        }
      });
      cards.sort((a, b) => {
        const ca = parsedCounts.get(a.dataset.listSlug) ?? 0;
        const cb = parsedCounts.get(b.dataset.listSlug) ?? 0;
        return cb - ca;
      });
      starsGrid.append(...cards);
    }
  }

  // 2. Live sync GitHub public repos, languages & recent pushes
  async function syncGitHubApi() {
    const [userRes, reposRes] = await Promise.all([
      fetchWithTimeout('https://api.github.com/users/ridloabelian'),
      fetchWithTimeout('https://api.github.com/users/ridloabelian/repos?per_page=100&sort=pushed'),
    ]);

    let publicTotal = null;
    if (userRes) {
      const user = await userRes.json();
      const repoCountEl = document.querySelector('[data-gh="repos"]');
      if (typeof user.public_repos === 'number') {
        publicTotal = user.public_repos;
        if (repoCountEl) repoCountEl.textContent = String(publicTotal);
      }
      markSynced('gh');
    }

    if (!reposRes) return;
    const repos = await reposRes.json();
    if (!Array.isArray(repos)) return;
    markSynced('gh');

    const active = repos.filter((r) => !r.fork && !r.archived);
    const summaryEl = document.querySelector('#gh-repo-summary');
    if (summaryEl) {
      summaryEl.textContent = `${active.length} ACTIVE · ${publicTotal ?? repos.length} PUBLIC`;
    }

    const pushList = document.querySelector('#recent-pushes');
    if (pushList && active.length > 0) {
      pushList.replaceChildren(
        ...active.slice(0, 5).map((repo) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = isSafeHttpsUrl(repo.html_url) ? repo.html_url : '#';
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
        card.dataset.cat = inferRepoCategory(r);
        card.dataset.repo = r.name;
        card.dataset.live = isSafeHttpsUrl(r.homepage) ? 'true' : 'false';
        card.dataset.tags = `${r.language || ''} ${r.description || ''}`;

        const top = document.createElement('div');
        top.className = 'dir-top';
        const link = document.createElement('a');
        link.href = isSafeHttpsUrl(r.html_url) ? r.html_url : '#';
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = `${r.name} ↗`;

        const badges = document.createElement('div');
        badges.className = 'dir-badges';
        if (isSafeHttpsUrl(r.homepage)) {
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

      const totalDirCount = document.querySelectorAll('#directory-groups .dir-item').length;
      const allBtn = document.querySelector('[data-all-count]');
      const navRepos = document.querySelector('[data-nav-repos]');
      if (allBtn) allBtn.textContent = `All · ${totalDirCount}`;
      if (navRepos) navRepos.textContent = `${totalDirCount} Systems`;

      applyDirectoryFilters();
    }
  }

  // 3. Shared fetch for ridlo.id/api/brain.json (used by Second Brain Bridge & HF AI Lab)
  const brainDataPromise = fetchWithTimeout('https://ridlo.id/api/brain.json')
    .then((res) => (res ? res.json() : null))
    .catch(() => null);

  async function syncSecondBrain() {
    const data = await brainDataPromise;
    if (!data) return;
    markSynced('brain');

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

      const valid = items.filter((it) => isSafeHttpsUrl(it.url));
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

  function createDynamicHfCard(item, kind, meta) {
    const id = item.id;
    const slug = id.split('/').slice(1).join('/') || id;
    const hubUrl = isSafeHttpsUrl(meta?.hubUrl)
      ? meta.hubUrl
      : kind === 'model'
        ? `https://huggingface.co/${id}`
        : `https://huggingface.co/${kind}s/${id}`;

    const card = document.createElement('article');
    card.className = 'hf-card card-spot';
    card.dataset.hfKind = kind;
    card.dataset.hfId = id;
    card.dataset.tags = `${kind} ${(item.tags || []).join(' ')} ${meta?.shortDescription || ''}`;

    const top = document.createElement('div');
    top.className = 'hf-card-top';
    const kindBadge = document.createElement('span');
    kindBadge.className = `hf-kind-badge ${kind}`;
    kindBadge.textContent = kind === 'space' ? '$0 STATIC SPACE' : kind.toUpperCase();
    top.appendChild(kindBadge);

    if (kind === 'space') {
      const liveTag = document.createElement('span');
      liveTag.className = 'live-tag';
      liveTag.textContent = 'Running ↗';
      top.appendChild(liveTag);
    } else if (typeof item.downloads === 'number' && item.downloads > 0) {
      const dl = document.createElement('span');
      dl.className = 'stack-tag hf-dl';
      dl.dataset.hfDl = '';
      dl.textContent = `↓ ${item.downloads}`;
      top.appendChild(dl);
    }

    const h3 = document.createElement('h3');
    const titleLink = document.createElement('a');
    titleLink.href = hubUrl;
    titleLink.target = '_blank';
    titleLink.rel = 'noopener';
    titleLink.textContent = `${meta?.title || slug} ↗`;
    h3.appendChild(titleLink);

    const metric = document.createElement('span');
    metric.className = 'hf-metric';
    metric.textContent = meta?.metricLabel || item.pipeline_tag || item.sdk || 'Open Artifact';

    const desc = document.createElement('p');
    desc.textContent =
      meta?.shortDescription ||
      item.cardData?.short_description ||
      `Open ${kind} on Hugging Face (@ridloabelian).`;

    const foot = document.createElement('div');
    foot.className = 'hf-card-foot';
    const footLink = document.createElement('a');
    footLink.href = hubUrl;
    footLink.target = '_blank';
    footLink.rel = 'noopener';
    footLink.textContent = kind === 'space' ? 'Open Space ↗' : kind === 'dataset' ? 'Dataset Viewer ↗' : 'Model Card ↗';
    foot.appendChild(footLink);

    card.append(top, h3, metric, desc, foot);
    return card;
  }

  // 4. Live sync Hugging Face Open AI Lab (models, datasets, spaces + brain.json enrichment)
  async function syncHuggingFaceLab() {
    const [modelsRes, datasetsRes, spacesRes, brainData] = await Promise.all([
      fetchWithTimeout('https://huggingface.co/api/models?author=ridloabelian'),
      fetchWithTimeout('https://huggingface.co/api/datasets?author=ridloabelian'),
      fetchWithTimeout('https://huggingface.co/api/spaces?author=ridloabelian'),
      brainDataPromise,
    ]);

    if (!modelsRes && !datasetsRes && !spacesRes) return;
    markSynced('hf');

    const [models, datasets, spaces] = await Promise.all([
      modelsRes ? modelsRes.json().catch(() => []) : Promise.resolve([]),
      datasetsRes ? datasetsRes.json().catch(() => []) : Promise.resolve([]),
      spacesRes ? spacesRes.json().catch(() => []) : Promise.resolve([]),
    ]);

    const metaMap = new Map();
    const hub = brainData?.huggingFaceHub || {};
    [
      ['model', hub.models],
      ['dataset', hub.datasets],
      ['space', hub.spaces],
    ].forEach(([kind, list]) => {
      if (!Array.isArray(list)) return;
      list.forEach((entry) => {
        if (entry?.id) metaMap.set(`${kind}:${entry.id}`, entry);
      });
    });

    const hfGrid = document.querySelector('#hf-grid');
    const existingKeys = new Set();
    document.querySelectorAll('#hf-grid .hf-card').forEach((card) => {
      if (card.dataset.hfKind && card.dataset.hfId) {
        existingKeys.add(`${card.dataset.hfKind}:${card.dataset.hfId}`);
      }
    });

    const groups = [
      ['model', Array.isArray(models) ? models : []],
      ['dataset', Array.isArray(datasets) ? datasets : []],
      ['space', Array.isArray(spaces) ? spaces : []],
    ];

    groups.forEach(([kind, list]) => {
      list.forEach((item) => {
        if (!item?.id || item.private) return;
        const key = `${kind}:${item.id}`;
        const existingCard = Array.from(document.querySelectorAll('#hf-grid .hf-card')).find(
          (c) => c.dataset.hfKind === kind && c.dataset.hfId === item.id
        );
        if (existingCard) {
          if (typeof item.downloads === 'number' && item.downloads > 0) {
            const dlEl = existingCard.querySelector('[data-hf-dl]');
            if (dlEl) dlEl.textContent = `↓ ${item.downloads}`;
          }
        } else if (hfGrid && !existingKeys.has(key)) {
          existingKeys.add(key);
          hfGrid.appendChild(createDynamicHfCard(item, kind, metaMap.get(key)));
        }
      });
    });

    const allCards = Array.from(document.querySelectorAll('#hf-grid .hf-card'));
    const totalCount = allCards.length;
    const modelCount = allCards.filter((c) => c.dataset.hfKind === 'model').length;
    const datasetCount = allCards.filter((c) => c.dataset.hfKind === 'dataset').length;
    const spaceCount = allCards.filter((c) => c.dataset.hfKind === 'space').length;

    const totalEl = document.querySelector('[data-hf="total"]');
    const summaryEl = document.querySelector('[data-hf-summary]');
    const headingEl = document.querySelector('[data-hf-heading]');
    const navHfEl = document.querySelector('[data-nav-hf]');
    if (totalEl) totalEl.textContent = String(totalCount);
    if (summaryEl) summaryEl.textContent = `🤗 AI Lab · ${totalCount} HF Repos`;
    if (headingEl) headingEl.textContent = `${totalCount} Open-Weight Artifacts.`;
    if (navHfEl) navHfEl.textContent = `${totalCount} AI Lab`;

    const tabLabels = {
      all: `All · ${totalCount}`,
      model: `🧠 Edge Models · ${modelCount}`,
      dataset: `📊 Datasets · ${datasetCount}`,
      space: `⚡ $0 Spaces · ${spaceCount}`,
    };
    hfFilterButtons.forEach((btn) => {
      const k = btn.dataset.hfKind;
      if (k && tabLabels[k]) btn.textContent = tabLabels[k];
    });

    applyHfFilters();
  }

  syncStarListsFromReadme();
  syncGitHubApi();
  syncSecondBrain();
  syncHuggingFaceLab();
})();
