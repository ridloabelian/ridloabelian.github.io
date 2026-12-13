(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const qsa = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  // 1. Theme Toggle & Persistence
  const themeBtn = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(mode) {
    const isDark = mode !== 'light';
    root.classList.toggle('dark', isDark);
    root.classList.toggle('light', !isDark);
    if (themeMeta) themeMeta.content = isDark ? '#13111c' : '#f1f0ef';
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(isDark));
    try {
      localStorage.setItem('ra-theme', isDark ? 'dark' : 'light');
    } catch {}
  }

  applyTheme(root.classList.contains('light') ? 'light' : 'dark');

  themeBtn?.addEventListener('click', () => {
    const next = root.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(next);
  });

  // 2. Top Banner Dismiss & Sticky Header
  const banner = document.getElementById('top-banner');
  const dismissBtn = document.getElementById('dismiss-banner');
  try {
    if (sessionStorage.getItem('ra-banner-dismissed') === '1' && banner) {
      banner.hidden = true;
    }
  } catch {}
  dismissBtn?.addEventListener('click', () => {
    if (banner) banner.hidden = true;
    try {
      sessionStorage.setItem('ra-banner-dismissed', '1');
    } catch {}
  });

  const siteHeader = document.getElementById('site-header');
  if (siteHeader) {
    window.addEventListener(
      'scroll',
      () => {
        siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
      },
      { passive: true },
    );
  }

  // Mobile Menu Drawer
  const mobileBtn = document.getElementById('mobile-nav-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileBtn && mobileDrawer) {
    function setDrawer(open) {
      mobileDrawer.classList.toggle('open', open);
      mobileBtn.setAttribute('aria-expanded', String(open));
    }
    mobileBtn.addEventListener('click', () => {
      setDrawer(!mobileDrawer.classList.contains('open'));
    });
    qsa('a', mobileDrawer).forEach((a) => {
      a.addEventListener('click', () => setDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) setDrawer(false);
    });
  }

  // 3. Hero Interactive Infrastructure Canvas (5 Views)
  const CANVAS_VIEWS = {
    build: {
      title: 'Build Architecture Topology',
      nodes: [
        { name: 'saif-agent', badge: 'RUST · 17 CRATES', tone: 'ok', desc: 'Pure-Rust autonomous agent runtime with ratatui TUI, axum WASM dashboard & Tauri v2.', left: 'sqlite-fts5-v3', right: '0ms startup', url: 'https://github.com/ridloabelian/saif-agent' },
        { name: 'saif-bot', badge: 'TAILSCALE MESH', tone: 'plum', desc: 'Multi-harness & multi-node control plane with WASM PWA + SaifGuard admission policy.', left: 'axum + pwa', right: 'encrypted mesh', url: 'https://github.com/ridloabelian/saif-bot' },
        { name: 'edge-anything', badge: 'RUST + CF D1', tone: 'info', desc: 'Deterministic SQLite WAL/FT5 state sync engine across Rust & Cloudflare Workers.', left: 'zero-conflict sync', right: '$0 edge', url: 'https://github.com/ridloabelian/edge-anything' },
        { name: 'agent-spend-kit', badge: 'GUARDRAIL', tone: 'ok', desc: 'Self-hosted budget caps, virtual-card policy engine & receipt reconciliation ledger.', left: 'spend limits', right: 'audit ledger', url: 'https://github.com/ridloabelian/agent-spend-kit' },
        { name: 'agent-undo', badge: 'MCP PROXY', tone: 'plum', desc: 'Transactional firewall, MCP proxy & physical grace-period rollback for agent mutations.', left: 'grace window', right: 'fail-closed', url: 'https://github.com/ridloabelian/agent-undo' },
        { name: 'ghadhul-bashar', badge: 'WEBGPU ONNX', tone: 'info', desc: '100% on-device gaze-protection extension powered by MobileNetV4 INT8 Vision (2.84 MB).', left: '0.9987 F1', right: '0kb cloud upload', url: 'https://ridloabelian.github.io/ghadhul-bashar/' },
      ],
    },
    mesh: {
      title: 'Sharia Compliance & Protocol Mesh',
      nodes: [
        { name: 'dalil-guard', badge: 'GO VERIFIER', tone: 'ok', desc: 'Deterministic Islamic citation firewall in single-binary Go + zero-CGO SQLite FTS5.', left: 'uthmani exact', right: '0% hallucination', url: 'https://github.com/ridloabelian/dalil-guard' },
        { name: 'shamela-engine', badge: 'GO + MCP', tone: 'plum', desc: 'Headless cross-platform Shamela Turath search engine & MCP server with SQLite FTS5.', left: '100k+ pages', right: 'offline-first', url: 'https://github.com/ridloabelian/shamela-engine' },
        { name: 'nusastack', badge: 'ONNX QUARTET', tone: 'info', desc: 'Zero-PyTorch Indonesian Sovereign AI SDK & WASM playground (NusaDoc, TamengNusa, NusaRAG, NusaVerif).', left: 'zero-pytorch', right: 'uu pdp guard', url: 'https://github.com/ridloabelian/nusastack' },
        { name: 'waqf-odoo-modules', badge: 'PSAK 412', tone: 'ok', desc: 'Odoo 19/18 enterprise ERP for Nazhir Wakaf: PSAK 412/112 & LSP BWI governance.', left: 'oca standard', right: 'odoo 18–19', url: 'https://github.com/ridloabelian/waqf-odoo-modules' },
        { name: 'coretax-mcp', badge: 'BIGINT DJP', tone: 'plum', desc: 'Offline deterministic BigInt MCP server for Indonesia General PKP Coretax XML.', left: 'exact idr', right: 'zero float drift', url: 'https://github.com/ridloabelian/coretax-mcp' },
        { name: 'quran.uno v1.2', badge: 'LIVE APP', tone: 'info', desc: 'Zero-dep Tahfizh sanctuary: 604-page Mushaf, FSRS scheduling & Base L2 Merkle proof.', left: '604 pages', right: 'base l2', url: 'https://quran.uno' },
      ],
    },
    scale: {
      title: 'Open AI Lab & Zero-Burn Edge',
      nodes: [
        { name: 'ziswaf-classifier-v2', badge: 'ONNX · 0.9875 F1', tone: 'plum', desc: 'Multilingual (ID/EN/AR) 3-head PSAK 412/409 Sharia ERP auto-coder exported to ONNX.', left: '0.0000 FAR', right: 'hugging face', url: 'https://huggingface.co/ridloabelian/ziswaf-classifier-v2-onnx' },
        { name: 'dalil-span-ner', badge: 'ONNX · 0.9890 F1', tone: 'ok', desc: '11-label BIO Quran/Hadith/Fiqh span extractor trained cleanly for client verification.', left: '0.0000 FPR', right: 'id / ar / en', url: 'https://huggingface.co/ridloabelian/dalil-span-ner-onnx' },
        { name: 'lyra-326m-q4', badge: 'WASM CHAT', tone: 'info', desc: '212 MB 4-bit KV-cached ONNX export running local instruction chat right in browser.', left: '4-bit kv-cache', right: '$0 inference', url: 'https://huggingface.co/ridloabelian/lyra-326m-instruct-onnx' },
        { name: 'flareroute', badge: 'EDGE GATEWAY', tone: 'plum', desc: 'Cloudflare Workers multi-protocol AI router with 19 strategies & 10-layer JSON compaction.', left: '19 strategies', right: 'd1 + kv', url: 'https://github.com/ridloabelian/flareroute' },
        { name: 'sharia-turath-space', badge: '$0 STATIC SPACE', tone: 'ok', desc: '4-in-1 ONNX Runtime Web sandbox: Sharia Guard, Dalil NER, ZISWAF v2 & Turath Embed.', left: 'onnx-web', right: 'static host', url: 'https://huggingface.co/spaces/ridloabelian/sharia-turath-onnx-playground' },
        { name: 'awesome-local-llms', badge: 'CATALOG', tone: 'info', desc: '5 Kitab Nol Rupiah field guides & 50 open-weight local LLM sizing specifications.', left: '50 models', right: 'q4 / q8 / fp16', url: 'https://github.com/ridloabelian/awesome-local-uncensored-llms' },
      ],
    },
    observe: {
      title: 'Telemetry, Knowledge Graph & Audit',
      nodes: [
        { name: 'ridlo.id /brain/', badge: 'LIVE GRAPH', tone: 'plum', desc: '160+ semantic nodes mapping Ventures, Essays, 92 ZK Notes & Hugging Face artifacts.', left: '423+ edges', right: 'force layout', url: '/brain/' },
        { name: 'mcp-ssh-server', badge: 'GO BASTION', tone: 'ok', desc: 'Zero-agent multi-host SSH & SFTP MCP server with Bash AST policy engine.', left: 'proxyjump', right: 'ast policy', url: 'https://github.com/ridloabelian/mcp-ssh-server' },
        { name: 'edge-pulse', badge: 'UPTIME MESH', tone: 'info', desc: '$0 multi-edge monitor across Cloudflare Workers, Vercel, Deno Deploy & Turso.', left: 'free-tier', right: 'multi-edge', url: 'https://edge-pulse.ridloabelian.workers.dev' },
        { name: 'mcp-whatsapp-rs', badge: 'RUST SILENT', tone: 'ok', desc: '100% read-only silent-reader WhatsApp collector & 10-tool MCP server in pure Rust.', left: 'zero auto-send', right: '10 mcp tools', url: 'https://github.com/ridloabelian/mcp-whatsapp-rs' },
        { name: 'zksr-shariah-brain', badge: 'FTS5 / BM25', tone: 'plum', desc: 'Distilled Web3 Shariah Second Brain with offline BM25 index & 12-rule contract auditor.', left: '12 rules', right: 'sqlite bm25', url: 'https://github.com/ridloabelian/zksr-web3-shariah-brain' },
        { name: 'lambung-kapal-os', badge: 'QUANT OS', tone: 'info', desc: 'Quantitative DES/ISSI screening & capital preservation rules under 0.5%–1.0% risk caps.', left: '0.5% cap', right: 'offline bm25', url: 'https://github.com/ridloabelian/lambung-kapal-risk-os' },
      ],
    },
    evolve: {
      title: 'Organizations & Open-Source Ecosystem',
      nodes: [
        { name: 'SAIF', badge: '17+ MODULES', tone: 'plum', desc: 'Scalable Agentic Infrastructure Factory governed by the 10-Gate Commercialization Filter.', left: 'saif.co.id', right: 'rust + go', url: 'https://saif.co.id' },
        { name: '@amalproduktif', badge: 'STBPN 3.3.00386', tone: 'ok', desc: 'BWI-licensed National Cash Waqf Nazhir pairing Blended Finance with real-sector equity.', left: 'psak 412', right: 'odoo 18–20', url: 'https://amalproduktif.or.id' },
        { name: '@asosiasinazhir', badge: 'NATIONAL ASSOC', tone: 'info', desc: 'Head of Innovation @ ANI advancing shared digital Nazhir ERP & LSP BWI standards.', left: '10 lsp schemes', right: 'open source', url: 'https://github.com/asosiasinazhir' },
        { name: '@WAQF-DAO', badge: 'BASE L2', tone: 'ok', desc: 'Zero-riba ERC-4626 Akad Musyarakah/Ujrah research & immutable Merkle transparency.', left: 'base l2', right: 'zero-debt', url: 'https://github.com/WAQF-DAO' },
        { name: 'nazhir-reach', badge: 'GROWTH OPS', tone: 'plum', desc: 'Sharia campaign attribution, wakif retention flywheel & PSAK 412 reporting.', left: 'utm ledger', right: 'wakif crm', url: 'https://github.com/ridloabelian/nazhir-reach' },
        { name: 'tabligh-os', badge: 'MEDIA PIPE', tone: 'info', desc: 'Agentic omnichannel content repurposing with explicit human publishing approval gates.', left: 'human gate', right: 'zero auto-post', url: 'https://github.com/ridloabelian/tabligh-os' },
      ],
    },
  };

  const canvasNodesWrap = document.getElementById('canvas-nodes');
  const canvasModeLabel = document.getElementById('canvas-mode-label');
  const inspTitle = document.getElementById('canvas-inspector-title');
  const inspDesc = document.getElementById('canvas-inspector-desc');
  const inspLink = document.getElementById('canvas-inspector-link');
  const dockTabs = qsa('.dock-tab');

  function selectCanvasNode(btn, nodeData) {
    if (!canvasNodesWrap) return;
    qsa('.infra-node', canvasNodesWrap).forEach((el) => el.classList.toggle('is-selected', el === btn));
    if (inspTitle) inspTitle.textContent = nodeData.name;
    if (inspDesc) inspDesc.textContent = nodeData.desc;
    if (inspLink) {
      const safeUrl =
        typeof nodeData.url === 'string' &&
        (nodeData.url.startsWith('https://') || (nodeData.url.startsWith('/') && !nodeData.url.startsWith('//')))
          ? nodeData.url
          : '#';
      inspLink.href = safeUrl;
      if (safeUrl.startsWith('/')) {
        inspLink.removeAttribute('target');
        inspLink.removeAttribute('rel');
        inspLink.textContent = 'Open Graph →';
      } else {
        inspLink.target = '_blank';
        inspLink.rel = 'noopener noreferrer';
        inspLink.textContent = 'Open Repository →';
      }
    }
  }

  function renderCanvasView(key) {
    const view = CANVAS_VIEWS[key];
    if (!view || !canvasNodesWrap) return;
    if (canvasModeLabel) canvasModeLabel.textContent = view.title;

    canvasNodesWrap.replaceChildren(
      ...view.nodes.map((node, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = idx === 0 ? 'infra-node is-selected' : 'infra-node';

        const head = document.createElement('div');
        head.className = 'infra-node__head';
        const nameSpan = document.createElement('span');
        nameSpan.className = 'infra-node__name';
        nameSpan.textContent = node.name;
        const badgeSpan = document.createElement('span');
        badgeSpan.className = `infra-badge infra-badge--${node.tone}`;
        badgeSpan.textContent = node.badge;
        head.append(nameSpan, badgeSpan);

        const descP = document.createElement('p');
        descP.className = 'infra-node__desc';
        descP.textContent = node.desc;

        const meta = document.createElement('div');
        meta.className = 'infra-node__meta';
        const mLeft = document.createElement('span');
        mLeft.textContent = node.left;
        const mRight = document.createElement('span');
        mRight.textContent = node.right;
        meta.append(mLeft, mRight);

        btn.append(head, descP, meta);
        btn.addEventListener('click', () => selectCanvasNode(btn, node));
        return btn;
      }),
    );

    const firstBtn = canvasNodesWrap.querySelector('.infra-node');
    if (firstBtn && view.nodes[0]) selectCanvasNode(firstBtn, view.nodes[0]);
  }

  dockTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.dock;
      dockTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderCanvasView(key);
    });
  });

  if (canvasNodesWrap) {
    qsa('.infra-node', canvasNodesWrap).forEach((btn, i) => {
      const fallbackNode = CANVAS_VIEWS.build.nodes[i];
      if (fallbackNode) btn.addEventListener('click', () => selectCanvasNode(btn, fallbackNode));
    });
  }

  // 4. Observe Panel Query Tab Switcher
  const queryTabs = qsa('.query-tab');
  const queryStrEl = document.getElementById('observe-query-str');
  const OBS_QUERIES = {
    snake: "SELECT * FROM github.contributions WHERE user = '@ridloabelian'",
    cards: "SELECT overview, stats, streak, langs FROM github.telemetry WHERE theme = 'dark'",
    pushes: "SELECT repo, language, summary FROM github.events ORDER BY pushed_at DESC LIMIT 5",
  };
  const paneMap = {
    snake: document.getElementById('pane-snake'),
    cards: document.getElementById('pane-cards'),
    pushes: document.getElementById('pane-pushes'),
  };

  queryTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.observe;
      queryTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      Object.entries(paneMap).forEach(([k, pane]) => {
        if (pane) pane.hidden = k !== target;
      });
      if (queryStrEl && OBS_QUERIES[target]) {
        queryStrEl.textContent = OBS_QUERIES[target];
      }
    });
  });

  // 5. Solari Mechanical Split-Flap Telemetry Board
  const splitBoardEl = document.getElementById('split-board');
  const splitSrEl = document.getElementById('split-board-sr');
  const BOARD_WIDTH = 22;
  const boardMetrics = {
    repos: { label: 'PUBLIC REPOS', val: '080' },
    stars: { label: 'STARRED INDEX', val: '1682' },
    catalog: { label: 'CATALOGED SYS', val: '070' },
    hf: { label: 'HF ARTIFACTS', val: '028' },
    notes: { label: 'ATOMIC NOTES', val: '092' },
    edges: { label: 'GRAPH EDGES', val: '423' },
  };
  const boardKeys = ['repos', 'stars', 'catalog', 'hf', 'notes', 'edges'];
  const boardRowEls = new Map();

  function formatRowString(label, val) {
    const cleanVal = String(val).replace(/[^0-9A-Z+]/gi, '').slice(0, 6);
    const padCount = Math.max(1, BOARD_WIDTH - label.length - cleanVal.length);
    return `${label}${' '.repeat(padCount)}${cleanVal}`.slice(0, BOARD_WIDTH);
  }

  function renderSplitBoard() {
    if (!splitBoardEl) return;
    splitBoardEl.replaceChildren();
    boardRowEls.clear();

    boardKeys.forEach((key) => {
      const metric = boardMetrics[key];
      const text = formatRowString(metric.label, metric.val);
      const valStart = BOARD_WIDTH - metric.val.length;

      const rowEl = document.createElement('div');
      rowEl.className = 'split-row';
      const tiles = [];

      for (let i = 0; i < BOARD_WIDTH; i++) {
        const ch = text[i] || ' ';
        const box = document.createElement('div');
        box.className = 'flap-char-container';

        const ghost = document.createElement('div');
        ghost.className = 'ghost-flap';

        const tile = document.createElement('div');
        tile.className = i >= valStart && ch !== ' ' ? 'flap-tile' : 'flap-tile is-dim';
        tile.textContent = ch === ' ' ? '\u00A0' : ch;

        box.append(ghost, tile);
        rowEl.appendChild(box);
        tiles.push(tile);
      }

      splitBoardEl.appendChild(rowEl);
      boardRowEls.set(key, tiles);
    });
  }

  function updateBoardMetric(key, rawNum) {
    if (!boardMetrics[key]) return;
    const numStr = String(rawNum).replace(/[^0-9]/g, '');
    if (!numStr) return;
    const padded = numStr.padStart(3, '0');
    boardMetrics[key].val = padded;

    const tiles = boardRowEls.get(key);
    const metric = boardMetrics[key];
    const text = formatRowString(metric.label, metric.val);
    const valStart = BOARD_WIDTH - metric.val.length;

    if (tiles) {
      tiles.forEach((tile, i) => {
        const ch = text[i] || ' ';
        const nextChar = ch === ' ' ? '\u00A0' : ch;
        const isNum = i >= valStart && ch !== ' ';
        tile.classList.toggle('is-dim', !isNum);
        if (tile.textContent !== nextChar) {
          tile.textContent = nextChar;
          if (!reducedMotion) {
            tile.classList.remove('is-flipping');
            void tile.offsetWidth;
            tile.classList.add('is-flipping');
          }
        }
      });
    }

    if (splitSrEl) {
      splitSrEl.textContent = boardKeys
        .map((k) => `${boardMetrics[k].label} ${boardMetrics[k].val}`)
        .join(', ');
    }
  }

  renderSplitBoard();

  // Trigger subtle flip sequence once on desktop scroll-in
  if (splitBoardEl && !reducedMotion && 'IntersectionObserver' in window) {
    const boardIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          qsa('.flap-tile:not(.is-dim)', splitBoardEl).forEach((tile, idx) => {
            setTimeout(() => {
              tile.classList.remove('is-flipping');
              void tile.offsetWidth;
              tile.classList.add('is-flipping');
            }, idx * 28);
          });
          boardIo.unobserve(entry.target);
        });
      },
      { threshold: 0.2 },
    );
    boardIo.observe(splitBoardEl);
  }

  // 6. Directory Search & Ecosystem Filters (70 static + dynamic extra repos)
  const dirSearch = document.getElementById('dir-search');
  const filterBtns = qsa('.filter-btn');
  const liveOnlyBtn = document.getElementById('live-only-btn');
  const toggleGroupsBtn = document.getElementById('toggle-groups-btn');
  const visibleCountEl = document.getElementById('dir-visible-count');
  const dirEmpty = document.getElementById('dir-empty');
  const resetDirBtn = document.getElementById('reset-dir-filter');
  let activeCat = 'all';
  let liveOnly = false;

  function applyDirFilters() {
    const query = (dirSearch?.value || '').trim().toLowerCase();
    const groups = qsa('#directory-groups .dir-group, #dynamic-repo-group');
    let shownTotal = 0;
    let catalogTotal = 0;

    groups.forEach((group) => {
      if (group.id === 'dynamic-repo-group' && !group.querySelector('.dir-item')) {
        group.hidden = true;
        return;
      }

      const items = qsa('.dir-item', group);
      let groupShown = 0;
      const groupCountEl = group.querySelector('.group-count');

      items.forEach((item) => {
        catalogTotal += 1;
        const catOk = activeCat === 'all' || item.dataset.cat === activeCat;
        const liveOk = !liveOnly || item.dataset.live === 'true';
        const hay = `${item.dataset.repo || ''} ${item.dataset.tags || ''} ${item.textContent || ''}`.toLowerCase();
        const searchOk = !query || hay.includes(query);
        const show = catOk && liveOk && searchOk;
        item.hidden = !show;
        if (show) {
          groupShown += 1;
          shownTotal += 1;
        }
      });

      const hideGroup = groupShown === 0;
      group.hidden = hideGroup;
      if (!hideGroup && (query || activeCat !== 'all' || liveOnly)) group.open = true;
      if (groupCountEl) {
        groupCountEl.textContent =
          groupShown === items.length ? `${items.length} repos` : `${groupShown} / ${items.length} repos`;
      }
    });

    if (visibleCountEl) visibleCountEl.textContent = `${shownTotal} / ${catalogTotal} SYSTEMS SHOWN`;
    if (dirEmpty) dirEmpty.hidden = shownTotal > 0;
  }

  dirSearch?.addEventListener('input', applyDirFilters);

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      applyDirFilters();
    });
  });

  liveOnlyBtn?.addEventListener('click', () => {
    liveOnly = !liveOnly;
    liveOnlyBtn.setAttribute('aria-pressed', String(liveOnly));
    applyDirFilters();
  });

  toggleGroupsBtn?.addEventListener('click', () => {
    const groups = qsa('#directory-groups .dir-group, #dynamic-repo-group').filter((g) => !g.hidden);
    const anyOpen = groups.some((g) => g.open);
    groups.forEach((g) => {
      g.open = !anyOpen;
    });
    toggleGroupsBtn.textContent = anyOpen ? 'Expand All' : 'Collapse All';
  });

  resetDirBtn?.addEventListener('click', () => {
    activeCat = 'all';
    liveOnly = false;
    if (dirSearch) dirSearch.value = '';
    if (liveOnlyBtn) liveOnlyBtn.setAttribute('aria-pressed', 'false');
    filterBtns.forEach((b) => {
      const on = b.dataset.cat === 'all';
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    applyDirFilters();
  });

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA';
    if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
      if (dirSearch) {
        e.preventDefault();
        dirSearch.focus();
      }
    } else if (e.key === 'Escape' && document.activeElement === dirSearch) {
      if (dirSearch.value) {
        dirSearch.value = '';
        applyDirFilters();
      } else {
        dirSearch.blur();
      }
    }
  });

  // 7. Star List Search Filter
  const starSearch = document.getElementById('star-search');
  starSearch?.addEventListener('input', () => {
    const q = starSearch.value.trim().toLowerCase();
    qsa('#stars-grid .star-card').forEach((card) => {
      card.hidden = Boolean(q && !(card.textContent || '').toLowerCase().includes(q));
    });
  });

  // 8. Copy /llms.txt Command Helper
  async function copyLlmsCommand(btn) {
    if (!btn) return;
    const orig = btn.dataset.origLabel || btn.textContent;
    btn.dataset.origLabel = orig;
    const cmd = 'curl -fsSL https://ridlo.id/llms.txt';
    try {
      await navigator.clipboard.writeText(cmd);
      btn.textContent = 'Copied command!';
    } catch {
      btn.textContent = cmd;
    }
    setTimeout(() => {
      btn.textContent = orig;
    }, 1800);
  }

  document.getElementById('copy-llms')?.addEventListener('click', function () {
    copyLlmsCommand(this);
  });
  document.getElementById('copy-llms-footer')?.addEventListener('click', function () {
    const pill = this.querySelector('.footer-card__pill');
    copyLlmsCommand(pill || this);
  });

  // 9. Live Sync (6s timeout, safe DOM APIs only, https:// validated)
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
      updateBoardMetric('stars', totalStars);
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
        updateBoardMetric('repos', user.public_repos);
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
          const desc = (repo.description || '').slice(0, 54);
          span.textContent = desc ? `${lang} · ${desc}` : lang;
          a.append(code, span);
          li.appendChild(a);
          return li;
        }),
      );
    }

    const existing = new Set(qsa('#directory-groups .dir-item').map((el) => (el.dataset.repo || '').toLowerCase()));
    const extraRepos = active.filter((r) => r.name && !existing.has(r.name.toLowerCase()));
    const dynGroup = document.getElementById('dynamic-repo-group');
    const dynGrid = document.getElementById('dynamic-repo-grid');
    const dynCount = document.getElementById('dynamic-repo-count');

    if (dynGroup && dynGrid && extraRepos.length > 0) {
      if (dynCount) dynCount.textContent = `${extraRepos.length} repos`;
      dynGrid.replaceChildren(
        ...extraRepos.map((r) => {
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

          const desc = document.createElement('p');
          desc.textContent = r.description || 'Public repository synced live from GitHub.';
          card.append(top, desc);
          return card;
        }),
      );
      dynGroup.hidden = false;
      applyDirFilters();
    }
  }

  async function syncBrainApi() {
    const res = await fetchWithTimeout('https://ridlo.id/api/brain.json');
    if (!res) return;
    const data = await res.json();
    const s = data.stats || {};

    if (typeof s.atomicNotes === 'number') {
      qsa('[data-stat="notes"]').forEach((el) => (el.textContent = String(s.atomicNotes)));
      updateBoardMetric('notes', s.atomicNotes);
    }
    if (typeof s.essays === 'number') {
      qsa('[data-stat="essays"]').forEach((el) => (el.textContent = String(s.essays)));
    }
    if (typeof s.ventures === 'number') {
      qsa('[data-stat="ventures"]').forEach((el) => (el.textContent = String(s.ventures)));
    }
    if (typeof s.connections === 'number') {
      qsa('[data-stat="edges"]').forEach((el) => (el.textContent = String(s.connections)));
      updateBoardMetric('edges', s.connections);
    }
    if (typeof s.hfModels === 'number') {
      qsa('[data-hf="models"]').forEach((el) => (el.textContent = String(s.hfModels)));
    }
    if (typeof s.hfDatasets === 'number') {
      qsa('[data-hf="datasets"]').forEach((el) => (el.textContent = String(s.hfDatasets)));
    }
    if (typeof s.hfSpaces === 'number') {
      qsa('[data-hf="spaces"]').forEach((el) => (el.textContent = String(s.hfSpaces)));
    }
    if (
      typeof s.hfModels === 'number' &&
      typeof s.hfDatasets === 'number' &&
      typeof s.hfSpaces === 'number'
    ) {
      updateBoardMetric('hf', s.hfModels + s.hfDatasets + s.hfSpaces);
    }

    const streamEl = document.getElementById('brain-stream');
    const essays = Array.isArray(data.knowledgeGraph?.essays) ? data.knowledgeGraph.essays : [];
    const notes = Array.isArray(data.knowledgeGraph?.notes) ? data.knowledgeGraph.notes : [];
    if (streamEl && (notes.length > 0 || essays.length > 0)) {
      const merged = [
        ...notes.slice(0, 1).map((n) => ({
          kind: n.noteId || 'ZK',
          title: n.title || n.slug,
          tag: (n.stage || 'EVERGREEN').toUpperCase(),
          url: n.url,
        })),
        ...essays.slice(0, 3).map((e) => ({
          kind: 'ESSAY',
          title: e.title || e.slug,
          tag: 'RIDLO.ID',
          url: e.url,
        })),
      ];
      if (merged.length > 0) {
        streamEl.replaceChildren(
          ...merged.map((item) => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = typeof item.url === 'string' && item.url.startsWith('https://') ? item.url : 'https://ridlo.id';
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            const time = document.createElement('time');
            time.textContent = item.kind;
            const span = document.createElement('span');
            span.textContent = item.title;
            const b = document.createElement('b');
            b.textContent = item.tag;
            a.append(time, span, b);
            li.appendChild(a);
            return li;
          }),
        );
      }
    }
  }

  syncStarListsFromReadme();
  syncGitHubApi();
  syncBrainApi();
})();
