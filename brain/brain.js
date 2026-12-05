(() => {
  const root = document.documentElement;
  const canvas = document.querySelector('#graph');
  const ctx = canvas.getContext('2d');
  const detail = document.querySelector('#detail');
  const detailType = document.querySelector('#detail-type');
  const detailTitle = document.querySelector('#detail-title');
  const detailDesc = document.querySelector('#detail-desc');
  const detailLinks = document.querySelector('#detail-links');
  const detailActions = document.querySelector('#detail-actions');
  const countEl = document.querySelector('#count');
  const syncStatus = document.querySelector('#sync-status');
  const searchInput = document.querySelector('#node-search');
  const typePills = Array.from(document.querySelectorAll('.pill'));
  const themeToggle = document.querySelector('#theme-toggle');

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('ra-theme', next);
    } catch {}
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = next === 'light' ? '#fafafa' : '#09090b';
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(next === 'light'));
  }

  if (themeToggle) {
    applyTheme(root.dataset.theme || 'dark');
    themeToggle.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
    });
  }

  const FALLBACK_NODES = [
    { slug: 'saif-scalable-agentic-infrastructure-factory', label: 'SAIF', type: 'venture', desc: 'AI-native One-Person Company & Managed Agentic App Store governed by the 10-Gate Commercialization Filter.', url: 'https://ridlo.id/projects/saif-scalable-agentic-infrastructure-factory' },
    { slug: 'amal-produktif-ecosystem', label: 'Amal Produktif × PT PIB', type: 'venture', desc: 'BWI-licensed National Cash Waqf Nazhir (STBPN 3.3.00386) paired with PT PIB under 3-Layer Islamic Blended Finance.', url: 'https://ridlo.id/projects/amal-produktif-ecosystem' },
    { slug: 'waqf-framework', label: 'WAQF Framework v1.2', type: 'venture', desc: '2D Prophetic Management standard (Wijhah–Azam–Qiyam–Fahs × SAFT) replacing PDCA/POAC/OKR.', url: 'https://ridlo.id/projects/waqf-framework' },
    { slug: 'hermes-multi-device-sovereign-agent-mesh', label: 'Hermes Sovereign Mesh', type: 'venture', desc: 'Encrypted Apple Silicon M4 + GMKTec Linux systemd agent mesh paired with a Karpathy LLM Wiki.', url: 'https://ridlo.id/projects/hermes-multi-device-sovereign-agent-mesh' },
    { slug: 'flareroute-edge-ai-gateway-token-optimizer', label: 'FlareRoute', type: 'venture', desc: 'Cloudflare Workers + D1 + KV multi-protocol AI gateway with 19 routing strategies and 10-layer token compression.', url: 'https://ridlo.id/projects/flareroute-edge-ai-gateway-token-optimizer' },
    { slug: 'openmuamalah-neuro-symbolic-sharia-compliance', label: 'OpenMuamalah', type: 'venture', desc: 'Neuro-symbolic Fiqh Muamalah compliance engine enforcing La Yufti guardrails and Fatwa DSN-MUI/KHES AST linting.', url: 'https://ridlo.id/projects/openmuamalah-neuro-symbolic-sharia-compliance' },
    { slug: 'waqf-odoo-erp-agentic-workflow', label: 'Waqf Odoo ERP (PSAK 412)', type: 'venture', desc: 'Open-source Odoo 18/19 suite for Waqf, Zakat & LKS mapped to PSAK 412/109 and 10 LSP BWI schemes.', url: 'https://ridlo.id/projects/waqf-odoo-erp-agentic-workflow' },
    { slug: 'odoo-ai-copilot-agentic-content', label: 'Odoo AI Copilot & Studio', type: 'venture', desc: 'Slide-over Odoo 20 ORM Copilot (Alt+A) and 8-stage 9:16 video pipeline with Whisper auto-retake & 0px overlap QA.', url: 'https://ridlo.id/projects/odoo-ai-copilot-agentic-content' },
    { slug: 'barakahvault-shariah-defi-waqf-chain', label: 'BarakahVault & Waqf Chain', type: 'venture', desc: 'Zero-riba ERC-4626 Akad Musyarakah/Ujrah DeFi PoC and immutable hash-chained Waqf transparency ledger.', url: 'https://ridlo.id/projects/barakahvault-shariah-defi-waqf-chain' },
    { slug: 'axiomos-company-os', label: 'AxiomOS', type: 'venture', desc: 'First-Principles Work & Company OS with Idiot Index Lab, 5-Min Time Blocking, DRI Micro-ERP, and Walk-Out Engine.', url: 'https://ridlo.id/projects/axiomos-company-os' },
    { slug: 'stack-nol-rupiah-bansosrouter', label: 'Stack Nol Rupiah', type: 'venture', desc: '5 Zero-Cost Cloud Playbooks + BansosRouter ($0 Lock AI Gateway) for Indonesian builders.', url: 'https://ridlo.id/projects/stack-nol-rupiah-bansosrouter' },
    { slug: 'saif-group-investments', label: 'SAIF Group (CTA Quant)', type: 'venture', desc: 'Quantitative DES/ISSI Sharia equity screening with strict 0.5%–1.0% risk caps and offline BM25/macro OS.', url: 'https://ridlo.id/projects/saif-group-investments' },
    { slug: 'qalam-darsnote-islamic-knowledge-suite', label: 'Islamic Knowledge Suite', type: 'venture', desc: 'Qalam, DarsNote, dalil-guard, shamela-engine, fiqh-muashir, turath-graph, and quran.uno v1.2.0.', url: 'https://ridlo.id/projects/qalam-darsnote-islamic-knowledge-suite' },
    { slug: 'saif-agent', label: 'saif-agent (Rust)', type: 'venture', desc: '17-crate pure-Rust autonomous AI agent (ratatui TUI, axum + WASM dashboard, Tauri v2, SQLite FTS5 v3).', url: 'https://github.com/ridloabelian/saif-agent' },
    { slug: 'saif-bot', label: 'saif-bot (Rust Mesh)', type: 'venture', desc: 'Pure-Rust multi-harness, multi-account & Tailscale multi-node AI agent control plane with SaifGuard admission.', url: 'https://github.com/ridloabelian/saif-bot' },
    { slug: 'dalil-guard', label: 'dalil-guard (Go)', type: 'venture', desc: 'Deterministic Islamic citation firewall & verifier in single-binary Go + zero-CGO SQLite FTS5.', url: 'https://github.com/ridloabelian/dalil-guard' },
    { slug: 'quran.uno', label: 'quran.uno v1.2.0', type: 'venture', desc: '0-dependency dual-runtime Tahfizh suite: 604-page Mushaf, FSRS, Mutasyabihat index, Peer Tasmi & WAQF DAO Base L2.', url: 'https://quran.uno' },
    { slug: 'zksr-web3-shariah-brain', label: 'zksr-web3-shariah-brain', type: 'venture', desc: 'Offline SQLite FTS5/BM25 Web3 Shariah Second Brain & 12-rule Shariah opportunity auditor.', url: 'https://github.com/ridloabelian/zksr-web3-shariah-brain' },
    { slug: 'ghadhul-bashar', label: 'ghadhul-bashar', type: 'venture', desc: '100% on-device surgical AI gaze-protection browser extension powered by WebGPU/WASM ONNX.', url: 'https://ridloabelian.github.io/ghadhul-bashar/' },
    { slug: 'agent-spend-kit', label: 'agent-spend-kit', type: 'venture', desc: 'Self-hosted budget controller, virtual-card policy engine & receipt reconciliation ledger for agents.', url: 'https://github.com/ridloabelian/agent-spend-kit' },
    { slug: 'agent-undo', label: 'agent-undo', type: 'venture', desc: 'Open-source transactional firewall, MCP proxy, and undo/grace-period safety layer for AI agents.', url: 'https://github.com/ridloabelian/agent-undo' },
    { slug: 'mcp-ssh-server', label: 'mcp-ssh-server (Go)', type: 'venture', desc: 'Zero-agent multi-host SSH & SFTP MCP server in Go with Bash AST policy engine & ProxyJump.', url: 'https://github.com/ridloabelian/mcp-ssh-server' },
    { slug: 'edge-pulse', label: 'edge-pulse', type: 'venture', desc: '100% free-tier multi-edge server & HTTP uptime monitor on Cloudflare Workers/D1, Vercel/Deno + Turso.', url: 'https://edge-pulse.ridloabelian.workers.dev' },
    { slug: 'nazhir-reach', label: 'nazhir-reach', type: 'venture', desc: 'Sharia-compliant campaign distribution, wakif retention flywheel & PSAK 412/109 attribution suite.', url: 'https://github.com/ridloabelian/nazhir-reach' },
    { slug: 'tabligh-os', label: 'tabligh-os', type: 'venture', desc: 'Agentic omnichannel content distribution, repurposing & human-governed publishing OS.', url: 'https://github.com/ridloabelian/tabligh-os' },

    { slug: 'hf:model:ziswaf-classifier-v2-onnx', label: 'ZISWAF Classifier v2', type: 'hf', stage: 'model', desc: 'Multilingual (ID/EN/AR) 3-head PSAK 412/409 Sharia ERP auto-coder (0.9875 F1 · 0.0000 FAR).', url: 'https://huggingface.co/ridloabelian/ziswaf-classifier-v2-onnx' },
    { slug: 'hf:model:dalil-span-ner-onnx', label: 'Dalil Span NER (ONNX)', type: 'hf', stage: 'model', desc: 'Multilingual (ID/AR/EN) 11-label BIO Quran/Hadith/Fiqh span extractor (0.9890 F1 · 0.0000 FPR).', url: 'https://huggingface.co/ridloabelian/dalil-span-ner-onnx' },
    { slug: 'hf:model:ghadhul-bashar-vision-onnx', label: 'Ghadhul Bashar Vision', type: 'hf', stage: 'model', desc: '2.84 MB INT8 MobileNetV4 multi-task age, modesty (0.9207 F1) & visual-domain router (0.9987 F1).', url: 'https://huggingface.co/ridloabelian/ghadhul-bashar-vision-onnx' },
    { slug: 'hf:model:lyra-326m-instruct-onnx', label: 'Lyra-326M-Instruct Q4', type: 'hf', stage: 'model', desc: '212.12 MB 4-bit KV-cached ONNX export of Lyra-326M-Instruct for client-side WASM chat.', url: 'https://huggingface.co/ridloabelian/lyra-326m-instruct-onnx' },
    { slug: 'hf:space:sharia-turath-onnx-playground', label: 'Sharia & Turath Space', type: 'hf', stage: 'space', desc: '4-in-1 client ONNX Runtime Web sandbox: Sharia Guard, Dalil NER, ZISWAF v2 & Turath Embed.', url: 'https://huggingface.co/spaces/ridloabelian/sharia-turath-onnx-playground', embedUrl: 'https://ridloabelian-sharia-turath-onnx-playground.static.hf.space/index.html' },

    { slug: 'quran-uno-v120-tahfizh-suite-dual-runtime-zero-dependency', label: 'Essay: quran.uno v1.2.0', type: 'essay', desc: 'Mushaf 604 halaman bebas iklan/donasi, FSRS Sabaq-Sabqi-Manzil, Mutasyabihat & WAQF DAO Base L2.', url: 'https://ridlo.id/posts/quran-uno-v120-tahfizh-suite-dual-runtime-zero-dependency', markdownUrl: 'https://ridlo.id/posts/quran-uno-v120-tahfizh-suite-dual-runtime-zero-dependency.md' },
    { slug: 'ghadhul-bashar-arsitektur-ai-on-device-pelindung-pandangan-dan-model-vision-etis', label: 'Essay: Ghadhul Bashar AI', type: 'essay', desc: 'Surgical Masking, Kaskade Adaptif & Model Vision Terlatih Etis 100% On-Device.', url: 'https://ridlo.id/posts/ghadhul-bashar-arsitektur-ai-on-device-pelindung-pandangan-dan-model-vision-etis', markdownUrl: 'https://ridlo.id/posts/ghadhul-bashar-arsitektur-ai-on-device-pelindung-pandangan-dan-model-vision-etis.md' },
    { slug: 'benchmark-ai-coding-agent-control-plane-open-source-linux-headless', label: 'Essay: Agent Control Planes', type: 'essay', desc: 'Peta & Benchmark 27+ AI Coding Agent Control Plane Open-Source di Linux Headless: Rust vs Go vs Bun vs Node.', url: 'https://ridlo.id/posts/benchmark-ai-coding-agent-control-plane-open-source-linux-headless', markdownUrl: 'https://ridlo.id/posts/benchmark-ai-coding-agent-control-plane-open-source-linux-headless.md' },
    { slug: 'waqf-prophetic-management-cycle-beyond-pdca-poac-okr', label: 'Essay: Beyond PDCA & OKR', type: 'essay', desc: 'How the WAQF Prophetic Management Cycle translates classical tafsir & Sirah into 4 corporate instruments.', url: 'https://ridlo.id/posts/waqf-prophetic-management-cycle-beyond-pdca-poac-okr', markdownUrl: 'https://ridlo.id/posts/waqf-prophetic-management-cycle-beyond-pdca-poac-okr.md' },
    { slug: 'islamic-blended-finance-sroi-real-sector-waqf', label: 'Essay: Islamic Blended Finance', type: 'essay', desc: 'Layering ZIS grants, CWLS Cash Waqf (Hifz al-Ashl), and PT PIB real-sector equity without mixing contracts.', url: 'https://ridlo.id/posts/islamic-blended-finance-sroi-real-sector-waqf', markdownUrl: 'https://ridlo.id/posts/islamic-blended-finance-sroi-real-sector-waqf.md' },
    { slug: 'flareroute-edge-ai-gateway-10-layer-token-compression', label: 'Essay: FlareRoute Edge Gateway', type: 'essay', desc: '19 routing strategies, 3-layer per-model KV lockouts, and 10-layer lossless JSON compression on Workers.', url: 'https://ridlo.id/posts/flareroute-edge-ai-gateway-10-layer-token-compression', markdownUrl: 'https://ridlo.id/posts/flareroute-edge-ai-gateway-10-layer-token-compression.md' },
    { slug: 'agentic-loop-engineering-15-levels-autonomy', label: 'Essay: Agentic Loop Engineering', type: 'essay', desc: 'Observation -> Validation -> State -> Stop Rule + Approval Gate across 15 levels of bare-metal autonomy.', url: 'https://ridlo.id/posts/agentic-loop-engineering-15-levels-autonomy', markdownUrl: 'https://ridlo.id/posts/agentic-loop-engineering-15-levels-autonomy.md' },

    { slug: 'audit-forensik-10-arketipe-hook-short-form-bias-survivorship-dan-dominasi-talking-head', label: 'ZK-086 Short-Form Hooks', type: 'note', noteId: 'ZK-086', stage: 'seedling', desc: 'Audit Forensik 10 Arketipe Hook Short-Form (Volume Dec 2026): Bias Survivorship & Dominasi Talking Head.', url: 'https://ridlo.id/notes/audit-forensik-10-arketipe-hook-short-form-bias-survivorship-dan-dominasi-talking-head', markdownUrl: 'https://ridlo.id/notes/audit-forensik-10-arketipe-hook-short-form-bias-survivorship-dan-dominasi-talking-head.md' },
    { slug: 'kalibrasi-guardrail-syariah-zero-false-refusal-vs-abliterasi-llm-lokal', label: 'ZK-074 Sharia Guardrails', type: 'note', noteId: 'ZK-074', stage: 'seedling', desc: 'Kalibrasi Guardrail Syariah & Zero False Refusal vs Abliterasi LLM Lokal.', url: 'https://ridlo.id/notes/kalibrasi-guardrail-syariah-zero-false-refusal-vs-abliterasi-llm-lokal', markdownUrl: 'https://ridlo.id/notes/kalibrasi-guardrail-syariah-zero-false-refusal-vs-abliterasi-llm-lokal.md' },
    { slug: 'agentic-local-ai-installer-sizing-supply-chain-hygiene', label: 'ZK-048 Local AI Sizing', type: 'note', noteId: 'ZK-048', stage: 'seedling', desc: 'Sizing Memori Konservatif, Verifikasi Air-Gap & Supply-Chain Hygiene untuk AI Lokal Offline.', url: 'https://ridlo.id/notes/agentic-local-ai-installer-sizing-supply-chain-hygiene', markdownUrl: 'https://ridlo.id/notes/agentic-local-ai-installer-sizing-supply-chain-hygiene.md' },
    { slug: 'sirah-empirical-management-hijrah-khandaq-fathu-makkah', label: 'ZK-040 Empirical Sirah', type: 'note', noteId: 'ZK-040', stage: 'evergreen', desc: 'Six Sirah milestones mapped to Wijhah–Azam–Qiyam–Fahs + 2-Day Executive Curriculum.', url: 'https://ridlo.id/notes/sirah-empirical-management-hijrah-khandaq-fathu-makkah', markdownUrl: 'https://ridlo.id/notes/sirah-empirical-management-hijrah-khandaq-fathu-makkah.md' },
    { slug: 'waqf-prophetic-management-cycle-wijhah-azam-qiyam-fahs', label: 'ZK-035 WAQF Cycle', type: 'note', noteId: 'ZK-035', stage: 'evergreen', desc: 'Tahbisul Ashl philosophy & Corporate Waqf solving Goals Gone Wild.', url: 'https://ridlo.id/notes/waqf-prophetic-management-cycle-wijhah-azam-qiyam-fahs', markdownUrl: 'https://ridlo.id/notes/waqf-prophetic-management-cycle-wijhah-azam-qiyam-fahs.md' },
    { slug: 'prophetic-leadership-8-pillars-best-leader-best-manager', label: 'ZK-033 8-Pillar Leadership', type: 'note', noteId: 'ZK-033', stage: 'evergreen', desc: 'Best Leader (Ridlo/SAFT) ⊕ Best Manager (Abelian) across 8 life & institutional pillars.', url: 'https://ridlo.id/notes/prophetic-leadership-8-pillars-best-leader-best-manager', markdownUrl: 'https://ridlo.id/notes/prophetic-leadership-8-pillars-best-leader-best-manager.md' },
    { slug: 'ten-gate-open-source-commercialization-filter', label: 'ZK-032 10-Gate Filter', type: 'note', noteId: 'ZK-032', stage: 'evergreen', desc: 'GitHub stars measure awareness, not PMF—10 gates before packaging any OSS repo in SAIF.', url: 'https://ridlo.id/notes/ten-gate-open-source-commercialization-filter', markdownUrl: 'https://ridlo.id/notes/ten-gate-open-source-commercialization-filter.md' },
    { slug: 'islamic-blended-finance-hifz-al-ashl', label: 'ZK-026 3-Layer Blended Finance', type: 'note', noteId: 'ZK-026', stage: 'evergreen', desc: 'Never expose retail Cash Waqf principal to uninsured biological or startup risk.', url: 'https://ridlo.id/notes/islamic-blended-finance-hifz-al-ashl', markdownUrl: 'https://ridlo.id/notes/islamic-blended-finance-hifz-al-ashl.md' },
    { slug: 'adalah-dhabith-oracle-digital-hisbah', label: 'ZK-025 Digital Hisbah Oracle', type: 'note', noteId: 'ZK-025', stage: 'budding', desc: 'Menerapkan verifikasi sanad Adalah & Dhabith pada oracle data dan Web3 RWA.', url: 'https://ridlo.id/notes/adalah-dhabith-oracle-digital-hisbah', markdownUrl: 'https://ridlo.id/notes/adalah-dhabith-oracle-digital-hisbah.md' },
    { slug: 'neo-pasar-madinah-la-kharaja-counter-institution', label: 'ZK-024 Neo-Pasar Madinah', type: 'note', noteId: 'ZK-024', stage: 'evergreen', desc: 'Break extractive platform rent-seeking with rent-free Manakhah counter-institutions & Hisbah.', url: 'https://ridlo.id/notes/neo-pasar-madinah-la-kharaja-counter-institution', markdownUrl: 'https://ridlo.id/notes/neo-pasar-madinah-la-kharaja-counter-institution.md' },
    { slug: 'la-yufti-neuro-symbolic-fiqh-of-code', label: 'ZK-023 La Yufti Fiqh of Code', type: 'note', noteId: 'ZK-023', stage: 'evergreen', desc: 'AI must never act as a Mufti; pair UU PDP scrubbing with deterministic Fatwa DSN-MUI/KHES AST linters.', url: 'https://ridlo.id/notes/la-yufti-neuro-symbolic-fiqh-of-code', markdownUrl: 'https://ridlo.id/notes/la-yufti-neuro-symbolic-fiqh-of-code.md' },
    { slug: 'karpathy-llm-wiki-compounding-knowledge', label: 'ZK-021 Karpathy LLM Wiki', type: 'note', noteId: 'ZK-021', stage: 'evergreen', desc: 'Compile raw sources into a continually maintained, cross-linked Markdown wiki over stateless RAG.', url: 'https://ridlo.id/notes/karpathy-llm-wiki-compounding-knowledge', markdownUrl: 'https://ridlo.id/notes/karpathy-llm-wiki-compounding-knowledge.md' },
    { slug: 'agentic-loop-engineering-over-prompting', label: 'ZK-019 Agentic Loop', type: 'note', noteId: 'ZK-019', stage: 'evergreen', desc: 'Reliability comes from Observation, Validation, State, Stop Rules, and Physical Approval Gates.', url: 'https://ridlo.id/notes/agentic-loop-engineering-over-prompting', markdownUrl: 'https://ridlo.id/notes/agentic-loop-engineering-over-prompting.md' },
    { slug: 'ai-agent-security-red-teaming-kontrol-fisik', label: 'ZK-014 Physical AI Security', type: 'note', noteId: 'ZK-014', stage: 'evergreen', desc: 'Polite prompts are not security controls; enforce OS sandboxes, least privilege & red-teaming.', url: 'https://ridlo.id/notes/ai-agent-security-red-teaming-kontrol-fisik', markdownUrl: 'https://ridlo.id/notes/ai-agent-security-red-teaming-kontrol-fisik.md' },
    { slug: 'five-minute-time-blocking-context-shield', label: 'ZK-012 5-Min Time Blocking', type: 'note', noteId: 'ZK-012', stage: 'evergreen', desc: '5–15m execution blocks, 3 MIT completions, One-Day-One-Context shields & 6h+ sleep floor.', url: 'https://ridlo.id/notes/five-minute-time-blocking-context-shield', markdownUrl: 'https://ridlo.id/notes/five-minute-time-blocking-context-shield.md' },
    { slug: 'first-principles-thinking-fakta-dasar', label: 'ZK-005 First Principles', type: 'note', noteId: 'ZK-005', stage: 'evergreen', desc: 'Strip every system down to fundamental physical and economic truths before rebuilding.', url: 'https://ridlo.id/notes/first-principles-thinking-fakta-dasar', markdownUrl: 'https://ridlo.id/notes/first-principles-thinking-fakta-dasar.md' },
  ];

  const FALLBACK_EDGES = [
    ['saif-scalable-agentic-infrastructure-factory', 'ten-gate-open-source-commercialization-filter'],
    ['saif-scalable-agentic-infrastructure-factory', 'flareroute-edge-ai-gateway-token-optimizer'],
    ['saif-scalable-agentic-infrastructure-factory', 'hermes-multi-device-sovereign-agent-mesh'],
    ['saif-scalable-agentic-infrastructure-factory', 'agentic-loop-engineering-over-prompting'],
    ['saif-scalable-agentic-infrastructure-factory', 'saif-agent'],
    ['saif-scalable-agentic-infrastructure-factory', 'saif-bot'],
    ['saif-scalable-agentic-infrastructure-factory', 'tabligh-os'],
    ['saif-agent', 'saif-bot'],
    ['saif-agent', 'agent-spend-kit'],
    ['saif-agent', 'agent-undo'],
    ['saif-agent', 'mcp-ssh-server'],
    ['saif-bot', 'benchmark-ai-coding-agent-control-plane-open-source-linux-headless'],
    ['amal-produktif-ecosystem', 'islamic-blended-finance-hifz-al-ashl'],
    ['amal-produktif-ecosystem', 'islamic-blended-finance-sroi-real-sector-waqf'],
    ['amal-produktif-ecosystem', 'waqf-odoo-erp-agentic-workflow'],
    ['amal-produktif-ecosystem', 'nazhir-reach'],
    ['waqf-odoo-erp-agentic-workflow', 'nazhir-reach'],
    ['waqf-odoo-erp-agentic-workflow', 'hf:model:ziswaf-classifier-v2-onnx'],
    ['waqf-framework', 'waqf-prophetic-management-cycle-wijhah-azam-qiyam-fahs'],
    ['waqf-framework', 'waqf-prophetic-management-cycle-beyond-pdca-poac-okr'],
    ['waqf-framework', 'sirah-empirical-management-hijrah-khandaq-fathu-makkah'],
    ['waqf-framework', 'prophetic-leadership-8-pillars-best-leader-best-manager'],
    ['hermes-multi-device-sovereign-agent-mesh', 'karpathy-llm-wiki-compounding-knowledge'],
    ['hermes-multi-device-sovereign-agent-mesh', 'ai-agent-security-red-teaming-kontrol-fisik'],
    ['hermes-multi-device-sovereign-agent-mesh', 'hf:model:lyra-326m-instruct-onnx'],
    ['hf:model:lyra-326m-instruct-onnx', 'agentic-local-ai-installer-sizing-supply-chain-hygiene'],
    ['flareroute-edge-ai-gateway-token-optimizer', 'flareroute-edge-ai-gateway-10-layer-token-compression'],
    ['flareroute-edge-ai-gateway-token-optimizer', 'stack-nol-rupiah-bansosrouter'],
    ['flareroute-edge-ai-gateway-token-optimizer', 'edge-pulse'],
    ['openmuamalah-neuro-symbolic-sharia-compliance', 'la-yufti-neuro-symbolic-fiqh-of-code'],
    ['openmuamalah-neuro-symbolic-sharia-compliance', 'hf:model:dalil-span-ner-onnx'],
    ['openmuamalah-neuro-symbolic-sharia-compliance', 'hf:model:ghadhul-bashar-vision-onnx'],
    ['openmuamalah-neuro-symbolic-sharia-compliance', 'hf:space:sharia-turath-onnx-playground'],
    ['qalam-darsnote-islamic-knowledge-suite', 'dalil-guard'],
    ['qalam-darsnote-islamic-knowledge-suite', 'quran.uno'],
    ['qalam-darsnote-islamic-knowledge-suite', 'adalah-dhabith-oracle-digital-hisbah'],
    ['qalam-darsnote-islamic-knowledge-suite', 'hf:model:dalil-span-ner-onnx'],
    ['quran.uno', 'quran-uno-v120-tahfizh-suite-dual-runtime-zero-dependency'],
    ['barakahvault-shariah-defi-waqf-chain', 'neo-pasar-madinah-la-kharaja-counter-institution'],
    ['barakahvault-shariah-defi-waqf-chain', 'openmuamalah-neuro-symbolic-sharia-compliance'],
    ['barakahvault-shariah-defi-waqf-chain', 'zksr-web3-shariah-brain'],
    ['axiomos-company-os', 'five-minute-time-blocking-context-shield'],
    ['axiomos-company-os', 'first-principles-thinking-fakta-dasar'],
    ['agentic-loop-engineering-15-levels-autonomy', 'agentic-loop-engineering-over-prompting'],
    ['agentic-loop-engineering-15-levels-autonomy', 'ai-agent-security-red-teaming-kontrol-fisik'],
    ['waqf-prophetic-management-cycle-beyond-pdca-poac-okr', 'sirah-empirical-management-hijrah-khandaq-fathu-makkah'],
    ['saif-group-investments', 'first-principles-thinking-fakta-dasar'],
    ['agent-spend-kit', 'ai-agent-security-red-teaming-kontrol-fisik'],
    ['agent-undo', 'ai-agent-security-red-teaming-kontrol-fisik'],
    ['ghadhul-bashar', 'ghadhul-bashar-arsitektur-ai-on-device-pelindung-pandangan-dan-model-vision-etis'],
    ['ghadhul-bashar', 'hf:model:ghadhul-bashar-vision-onnx'],
    ['hf:model:ghadhul-bashar-vision-onnx', 'kalibrasi-guardrail-syariah-zero-false-refusal-vs-abliterasi-llm-lokal'],
    ['tabligh-os', 'audit-forensik-10-arketipe-hook-short-form-bias-survivorship-dan-dominasi-talking-head'],
    ['hf:space:sharia-turath-onnx-playground', 'hf:model:ziswaf-classifier-v2-onnx'],
    ['hf:space:sharia-turath-onnx-playground', 'hf:model:dalil-span-ner-onnx'],
  ];

  let nodes = [];
  let edges = [];
  let slugToIdx = new Map();
  let w = 0;
  let h = 0;
  let dpr = 1;
  let scale = 1;
  let ox = 0;
  let oy = 0;
  let dragNode = null;
  let isPanning = false;
  let panStart = { x: 0, y: 0 };
  let pointerDownPos = { x: 0, y: 0 };
  let hoverNode = null;
  let selectedNode = null;
  let activeType = 'all';
  let searchQuery = '';

  function isSafeHttpsUrl(url) {
    return typeof url === 'string' && url.startsWith('https://');
  }

  function ctaLabelForUrl(url) {
    try {
      const host = new URL(url).hostname;
      if (host === 'ridlo.id' || host.endsWith('.ridlo.id')) return 'Read on ridlo.id ↗';
      if (host === 'github.com' || host.endsWith('.github.com')) return 'View on GitHub ↗';
      if (host === 'huggingface.co' || host.endsWith('.huggingface.co')) return 'Open on Hugging Face ↗';
    } catch {}
    return 'Open Live App ↗';
  }

  function colorFor(node) {
    const isLight = root.dataset.theme === 'light';
    if (node.type === 'venture') return isLight ? '#059669' : '#10b981';
    if (node.type === 'essay') return isLight ? '#2563eb' : '#60a5fa';
    if (node.type === 'hf') return isLight ? '#0891b2' : '#22d3ee';
    if (node.type === 'note' && node.stage && node.stage !== 'evergreen') {
      return isLight ? '#7c3aed' : '#a78bfa';
    }
    return isLight ? '#b45309' : '#e5c158';
  }

  function matchesFilter(node) {
    const typeOk = activeType === 'all' || node.type === activeType;
    if (!typeOk) return false;
    if (!searchQuery) return true;
    const hay = `${node.label} ${node.title || ''} ${node.noteId || ''} ${node.desc} ${node.slug}`.toLowerCase();
    return hay.includes(searchQuery);
  }

  function buildGraph(rawNodes, rawEdges) {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const cx = w * 0.54;
    const cy = h * 0.5;
    const spread = Math.min(w, h) * 0.36;

    slugToIdx = new Map();
    nodes = rawNodes.map((item, i) => {
      const angle = (i / Math.max(rawNodes.length, 1)) * Math.PI * 2;
      const ring = 0.35 + ((i * 7) % 10) * 0.065;
      slugToIdx.set(item.slug, i);
      return {
        ...item,
        idx: i,
        x: cx + Math.cos(angle) * spread * ring,
        y: cy + Math.sin(angle) * spread * ring,
        vx: 0,
        vy: 0,
        r: item.type === 'venture' ? 9 : item.type === 'essay' ? 7 : item.type === 'hf' ? 6.5 : 5.5,
      };
    });

    const edgeSet = new Set();
    edges = [];
    rawEdges.forEach(([aSlug, bSlug]) => {
      const a = slugToIdx.get(aSlug);
      const b = slugToIdx.get(bSlug);
      if (a === undefined || b === undefined || a === b) return;
      const key = a < b ? `${a}:${b}` : `${b}:${a}`;
      if (edgeSet.has(key)) return;
      edgeSet.add(key);
      edges.push([a, b]);
    });

    updateCount();
  }

  function updateCount() {
    if (!countEl) return;
    const visible = nodes.filter(matchesFilter).length;
    countEl.textContent =
      visible === nodes.length
        ? `${nodes.length} NODES · ${edges.length} CONNECTIONS`
        : `${visible} / ${nodes.length} NODES MATCHED · ${edges.length} EDGES`;
  }

  function toWorld(clientX, clientY) {
    return { x: (clientX - ox) / scale, y: (clientY - oy) / scale };
  }

  function findNodeAt(pt) {
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      if (Math.hypot(n.x - pt.x, n.y - pt.y) <= n.r + 7 / scale) return n;
    }
    return null;
  }

  function openInspector(node) {
    selectedNode = node;
    const tagPrefix = node.noteId ? `${node.noteId} · ` : '';
    const stageText = node.stage ? ` (${node.stage.toUpperCase()})` : '';
    const typeLabel = node.type === 'hf' ? 'HF AI LAB' : node.type.toUpperCase();
    detailType.textContent = `${tagPrefix}${typeLabel}${stageText}`;
    detailTitle.textContent = node.title || node.label;
    detailDesc.textContent = node.desc || '';

    detailLinks.replaceChildren();
    const neighborIndices = [];
    edges.forEach(([a, b]) => {
      if (a === node.idx) neighborIndices.push(b);
      else if (b === node.idx) neighborIndices.push(a);
    });
    neighborIndices.slice(0, 10).forEach((ni) => {
      const nb = nodes[ni];
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'neighbor-chip';
      chip.textContent = nb.noteId ? `${nb.noteId} ${nb.label.slice(0, 22)}` : nb.label;
      chip.addEventListener('click', () => {
        ox = w * 0.5 - nb.x * scale;
        oy = h * 0.5 - nb.y * scale;
        openInspector(nb);
      });
      detailLinks.appendChild(chip);
    });

    detailActions.replaceChildren();
    if (isSafeHttpsUrl(node.url)) {
      const readLink = document.createElement('a');
      readLink.className = 'action-link';
      readLink.href = node.url;
      readLink.target = '_blank';
      readLink.rel = 'noopener';
      readLink.textContent = ctaLabelForUrl(node.url);
      detailActions.appendChild(readLink);
    }
    if (isSafeHttpsUrl(node.embedUrl)) {
      const appLink = document.createElement('a');
      appLink.className = 'action-link secondary';
      appLink.href = node.embedUrl;
      appLink.target = '_blank';
      appLink.rel = 'noopener';
      appLink.textContent = 'Launch Static App ↗';
      detailActions.appendChild(appLink);
    }
    if (isSafeHttpsUrl(node.markdownUrl)) {
      const mdLink = document.createElement('a');
      mdLink.className = 'action-link secondary';
      mdLink.href = node.markdownUrl;
      mdLink.target = '_blank';
      mdLink.rel = 'noopener';
      mdLink.textContent = 'Raw .md ↗';
      detailActions.appendChild(mdLink);
    }

    detail.classList.add('open');
  }

  function stepPhysics() {
    const cx = w * 0.54;
    const cy = h * 0.5;
    for (const n of nodes) {
      n.vx += (cx - n.x) * 0.00018;
      n.vy += (cy - n.y) * 0.00018;
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distSq = dx * dx + dy * dy || 1;
        if (distSq > 48000) continue;
        const force = 150 / distSq;
        a.vx += dx * force;
        a.vy += dy * force;
        b.vx -= dx * force;
        b.vy -= dy * force;
      }
    }

    for (const [ai, bi] of edges) {
      const a = nodes[ai];
      const b = nodes[bi];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const spring = ((dist - 110) * 0.0012) / dist;
      a.vx += dx * spring;
      a.vy += dy * spring;
      b.vx -= dx * spring;
      b.vy -= dy * spring;
    }

    for (const n of nodes) {
      if (n === dragNode) continue;
      n.vx *= 0.88;
      n.vy *= 0.88;
      n.x += n.vx;
      n.y += n.vy;
    }
  }

  function render() {
    stepPhysics();
    const isLight = root.dataset.theme === 'light';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);

    const activeNode = hoverNode || selectedNode;

    for (const [ai, bi] of edges) {
      const a = nodes[ai];
      const b = nodes[bi];
      const aMatch = matchesFilter(a);
      const bMatch = matchesFilter(b);
      const isHighlight = activeNode && (activeNode.idx === ai || activeNode.idx === bi);
      const alpha = !aMatch && !bMatch ? 0.05 : isHighlight ? 0.65 : 0.16;
      ctx.strokeStyle = isHighlight
        ? `rgba(16, 185, 129, ${alpha})`
        : isLight
          ? `rgba(9, 9, 11, ${alpha})`
          : `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = isHighlight ? 1.3 / scale : 0.75 / scale;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    for (const n of nodes) {
      const visible = matchesFilter(n);
      const isFocus = n === hoverNode || n === selectedNode;
      ctx.globalAlpha = visible ? 1 : 0.14;
      ctx.fillStyle = colorFor(n);
      ctx.beginPath();
      ctx.arc(n.x, n.y, isFocus ? n.r + 2.5 : n.r, 0, Math.PI * 2);
      ctx.fill();

      if (isFocus) {
        ctx.strokeStyle = isLight ? '#09090b' : '#ffffff';
        ctx.lineWidth = 1.5 / scale;
        ctx.stroke();
      }

      if (
        (visible && (n.type === 'venture' || isFocus || activeType !== 'all' || scale > 1.2)) ||
        (searchQuery && visible)
      ) {
        ctx.font = `${isFocus ? 600 : 500} ${10.5 / Math.max(0.85, Math.min(scale, 1.3))}px "Geist Mono", monospace`;
        ctx.fillStyle = isLight ? '#18181b' : '#e4e4e7';
        ctx.fillText(n.label, n.x + n.r + 6, n.y + 3.5);
      }
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(render);
  }

  function zoomAt(clientX, clientY, factor) {
    const nextScale = Math.max(0.4, Math.min(2.6, scale * factor));
    const ratio = nextScale / scale;
    ox = clientX - (clientX - ox) * ratio;
    oy = clientY - (clientY - oy) * ratio;
    scale = nextScale;
  }

  canvas.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    const hit = findNodeAt(toWorld(e.clientX, e.clientY));
    if (hit) {
      dragNode = hit;
      canvas.setPointerCapture(e.pointerId);
    } else {
      isPanning = true;
      panStart = { x: e.clientX - ox, y: e.clientY - oy };
      canvas.setPointerCapture(e.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const pt = toWorld(e.clientX, e.clientY);
    if (dragNode) {
      dragNode.x = pt.x;
      dragNode.y = pt.y;
      dragNode.vx = 0;
      dragNode.vy = 0;
      return;
    }
    if (isPanning) {
      ox = e.clientX - panStart.x;
      oy = e.clientY - panStart.y;
      return;
    }
    hoverNode = findNodeAt(pt);
    canvas.style.cursor = hoverNode ? 'pointer' : 'grab';
  });

  canvas.addEventListener('pointerup', (e) => {
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (dragNode && moved < 6) {
      openInspector(dragNode);
    } else if (!dragNode && moved < 6) {
      const hit = findNodeAt(toWorld(e.clientX, e.clientY));
      if (hit) openInspector(hit);
    }
    dragNode = null;
    isPanning = false;
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, e.deltaY > 0 ? 0.91 : 1.1);
    },
    { passive: false }
  );

  document.querySelector('#close').addEventListener('click', () => {
    detail.classList.remove('open');
    selectedNode = null;
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      detail.classList.remove('open');
      selectedNode = null;
      return;
    }
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';
    if (e.key === '/' && !isTyping && searchInput) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  document.querySelector('#zoom-in').addEventListener('click', () => zoomAt(w * 0.5, h * 0.5, 1.2));
  document.querySelector('#zoom-out').addEventListener('click', () => zoomAt(w * 0.5, h * 0.5, 0.84));
  document.querySelector('#reset').addEventListener('click', () => {
    scale = 1;
    ox = 0;
    oy = 0;
    buildGraph(nodes, edges.map(([a, b]) => [nodes[a].slug, nodes[b].slug]));
  });

  typePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      activeType = pill.dataset.type || 'all';
      typePills.forEach((p) => p.classList.toggle('active', p === pill));
      updateCount();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.trim().toLowerCase();
      updateCount();
    });
  }

  window.addEventListener('resize', () => {
    buildGraph(nodes, edges.map(([a, b]) => [nodes[a].slug, nodes[b].slug]));
  });

  // Boot with Dec 2026 fallback snapshot, then live-hydrate from ridlo.id/api/brain.json
  buildGraph(FALLBACK_NODES, FALLBACK_EDGES);
  requestAnimationFrame(render);

  async function syncLiveGraph() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    try {
      const res = await fetch('https://ridlo.id/api/brain.json', { signal: controller.signal });
      if (!res.ok) return;
      const data = await res.json();
      const kg = data.knowledgeGraph || {};
      const hub = data.huggingFaceHub || {};
      const rawNodes = [];
      const rawEdges = [];

      (kg.ventures || []).forEach((v) => {
        rawNodes.push({
          slug: v.slug,
          label: (v.title || v.slug).split('—')[0].trim().slice(0, 28),
          title: v.title || v.slug,
          type: 'venture',
          desc: v.summary || v.domain || '',
          tags: Array.isArray(v.tags) ? v.tags : [],
          url: v.url,
        });
      });

      (kg.essays || []).forEach((e) => {
        rawNodes.push({
          slug: e.slug,
          label: (e.title || e.slug).split(':')[0].trim().slice(0, 28),
          title: e.title || e.slug,
          type: 'essay',
          desc: e.tldr || e.excerpt || '',
          tags: Array.isArray(e.tags) ? e.tags : [],
          url: e.url,
          markdownUrl: e.markdownUrl,
        });
      });

      (kg.notes || []).forEach((n) => {
        rawNodes.push({
          slug: n.slug,
          noteId: n.noteId || '',
          stage: n.stage || 'evergreen',
          label: n.noteId ? `${n.noteId} ${(n.title || '').split(':')[0].slice(0, 20)}` : (n.title || n.slug).slice(0, 26),
          title: n.title || n.slug,
          type: 'note',
          desc: n.summary || '',
          tags: Array.isArray(n.tags) ? n.tags : [],
          url: n.url,
          markdownUrl: n.markdownUrl,
        });
      });

      [
        ['model', hub.models],
        ['dataset', hub.datasets],
        ['space', hub.spaces],
      ].forEach(([kind, items]) => {
        if (!Array.isArray(items)) return;
        items.forEach((item) => {
          if (!item?.slug) return;
          const nodeSlug = `hf:${item.kind || kind}:${item.slug}`;
          rawNodes.push({
            slug: nodeSlug,
            label: (item.title || item.slug).split('(')[0].trim().slice(0, 26),
            title: item.title || item.slug,
            type: 'hf',
            stage: item.kind || kind,
            desc: item.description || item.shortDescription || '',
            tags: Array.isArray(item.pillars) ? item.pillars : [],
            url: item.hubUrl,
            embedUrl: item.embedUrl || null,
          });
          (item.relatedProjects || []).forEach((projSlug) => {
            rawEdges.push([nodeSlug, projSlug]);
          });
          (item.relatedNotes || []).forEach((noteSlug) => {
            rawEdges.push([nodeSlug, noteSlug]);
          });
        });
      });

      (kg.edges || []).forEach((edge) => {
        if (edge && edge.from && edge.to) {
          rawEdges.push([edge.from, edge.to]);
        }
      });

      // Connect ventures/essays sharing tags so clusters stay cohesive
      const tagIndex = new Map();
      rawNodes.forEach((n) => {
        (n.tags || []).forEach((t) => {
          if (!tagIndex.has(t)) tagIndex.set(t, []);
          tagIndex.get(t).push(n.slug);
        });
      });
      tagIndex.forEach((slugs) => {
        for (let i = 0; i < Math.min(slugs.length, 6) - 1; i++) {
          rawEdges.push([slugs[i], slugs[i + 1]]);
        }
      });

      if (rawNodes.length > 0) {
        buildGraph(rawNodes, rawEdges);
        if (syncStatus) {
          syncStatus.textContent = `LIVE · RIDLO.ID (${rawNodes.length} NODES)`;
        }
      }
    } catch {
      // Keep curated Dec 2026 snapshot if offline or blocked
    } finally {
      clearTimeout(timer);
    }
  }

  syncLiveGraph();
})();
