(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Ambient drifting ink-speck canvas + parallax Devanagari watermarks ---------- */
  const bg = document.createElement("canvas");
  bg.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;";
  bg.setAttribute("aria-hidden", "true");
  document.body.prepend(bg);
  document.querySelector("main").style.cssText = "position:relative;z-index:1;";
  const bctx = bg.getContext("2d");
  let bW = 0, bH = 0;
  const specks = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 1.6, p: Math.random() * 6.28, c: Math.random() < 0.3 }));
  function resizeBg() {
    bW = innerWidth; bH = innerHeight;
    const d = Math.min(devicePixelRatio || 1, 2);
    bg.width = bW * d; bg.height = bH * d; bctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function drawBg(t) {
    bctx.clearRect(0, 0, bW, bH);
    for (const s of specks) {
      const x = s.x * bW + Math.sin(t * 0.0005 + s.p) * 18;
      const y = ((s.y * bH - scrollY * 0.06) % bH + bH) % bH;
      bctx.fillStyle = s.c ? "rgba(196,80,42,0.16)" : "rgba(24,32,51,0.1)";
      bctx.beginPath(); bctx.arc(x, y, s.r, 0, Math.PI * 2); bctx.fill();
    }
    requestAnimationFrame(drawBg);
  }
  addEventListener("resize", resizeBg); resizeBg(); requestAnimationFrame(drawBg);

  const wms = [...document.querySelectorAll(".watermark")];
  addEventListener("scroll", () => {
    wms.forEach((w, i) => {
      const r = w.parentElement.getBoundingClientRect();
      w.style.transform = `translate3d(${((r.top * 0.12) * (i % 2 ? -1 : 1)).toFixed(1)}px, 0, 0)`;
    });
  }, { passive: true });

  /* ---------- Nirman-cli inspired live typewriter -> animated tree builder ---------- */
  const NODES = [
    ["01-nirmana/", "→ Build & ship", "#nirmana"],
    ["02-vishleshana/", "→ Analyze & debug", "#vishleshana"],
    ["03-pramana/", "→ Evidence seals", "#pramana"],
    ["04-lipi/", "→ Honest essays", "#lipi"],
  ];
  const SPEC_RAW = [
    `hemanth/`,
    `├── 01-nirmana/      # systems built from scratch`,
    `├── 02-vishleshana/  # reading & debugging graphs`,
    `├── 03-pramana/      # numbers backed by evidence`,
    `└── 04-lipi/         # honest lessons written down`,
  ].join("\n");
  let typeTimer = 0;
  function runBuild() {
    clearInterval(typeTimer);
    const specEl = $(".md-spec");
    specEl.textContent = "";
    $("#build-status").textContent = "TYPING…";
    $("#tree-out").innerHTML = "";
    let i = 0;
    typeTimer = setInterval(() => {
      i += 4;
      specEl.textContent = SPEC_RAW.slice(0, i);
      if (i >= SPEC_RAW.length) {
        clearInterval(typeTimer);
        $("#build-status").textContent = "BUILDING…";
        $("#tree-out").innerHTML = NODES.map(([n, d, h]) => `<a href="${h}"><span>✓ created ${n}</span><span>${d}</span></a>`).join("");
        [...$("#tree-out").querySelectorAll("a")].forEach((a, k) => setTimeout(() => a.classList.add("is-in"), 120 + k * 140));
        setTimeout(() => { $("#build-status").textContent = "4 CHAPTERS READY"; }, 760);
      }
    }, 18);
  }
  runBuild();
  $("#build-btn").addEventListener("click", () => {
    runBuild();
    setTimeout(() => document.querySelector("#nirmana").scrollIntoView({ behavior: "smooth" }), 950);
  });

  /* ---------- 01 Nirmana Build Grid ---------- */
  const BUILDS = [
    { tag: "CHRYSELYS · SOLE BACKEND & INFRA", title: "Pharma data engineering platform", accent: true, body: "Built from scratch on AWS (dev & staging): 99 Terraform files (~10,800 lines), a 10-stage Spark/Athena pipeline over 860 GB raw / 7.2B rows in one partition, custom DynamoDB leases, fail-closed Cognito RBAC, and LLM source mapping.", stack: "Python · PySpark · Glue · Athena · DynamoDB · EventBridge · Terraform" },
    { tag: "ETEAM · 2ND AI HIRE · PARTNER TEAM", title: "Voice AI in two distinct systems", accent: false, body: "Careers-page web interview (ElevenLabs) parameterized across US, India, APAC & EMEA (30–200+/mo; ~30% fewer 3rd-party calls), plus report pipeline & work on a US-only Telnyx phone screener doing 1,000+ calls/day.", stack: "Python · FastAPI · Cloudflare Workers · TypeScript · ElevenLabs · Telnyx" },
    { tag: "INTERNAL BUILDS · SOLO & 140/141", title: "Policy as rows & SQL-scoped cost", accent: false, body: "Time-bound AWS access automation (~6.5 hrs solo; deployed & demoed; pending formal review), plus a multi-account cost dashboard (Oct–Nov 2026; dev demo; Azure adapter not connected) enforcing caller grants in SQL.", stack: "Lambda · DynamoDB · Bedrock · FastAPI · PostgreSQL · Next.js" },
    { tag: "PUBLIC OPEN SOURCE · GITHUB", title: "Nirman CLI, Vishleshana & Control Room", accent: true, body: "Nirman CLI on PyPI (builds folder trees from Markdown), Vishleshana (Python dependency-graph code lens), and Railway Control Room (TypeScript deploy monitor with duplicate-deploy guards).", stack: "Python · PyPI · TypeScript · GraphQL · Streamlit · LLM APIs" },
  ];
  $("#build-grid").innerHTML = BUILDS.map((b) => `<article class="b-card ${b.accent ? "b-card--accent" : ""}"><span>${esc(b.tag)}</span><h3>${esc(b.title)}</h3><p>${esc(b.body)}</p><div class="stack">${esc(b.stack)}</div></article>`).join("");

  /* ---------- 02 VISHLESHANA: DRAGGABLE ELASTIC PHYSICS GRAPH + LIVE SIGNAL PULSES! ---------- */
  const G_NODES = [
    { id: "s3", x: 132, y: 74, w: 146, h: 44, vx: 0, vy: 0, label: "S3 503 Burst", tag: "INCIDENT", detail: "Tiny ~10 KB files inherited shuffle sizing and committed in ~2 seconds on a bigger cluster. Decoupled output sizing and added a 0.3 s structural source test." },
    { id: "const", x: 332, y: 58, w: 152, h: 44, vx: 0, vy: 0, label: "10× Sizing Myth", tag: "DISPROVED", detail: "Four plans relied on a hardcoded multiplier. Verified two independent ways (direct reads & live row counts): one table actually shrank to 0.25×." },
    { id: "dpu", x: 525, y: 88, w: 140, h: 44, vx: 0, vy: 0, label: "800 vs 120 DPU", tag: "RATIO", detail: "Cutting workers stretched wall time 13× — making the smaller cluster 2.4× MORE expensive on identical work." },
    { id: "corr", x: 184, y: 214, w: 152, h: 44, vx: 0, vy: 0, label: "68 vs 601 Codes", tag: "CORRECTNESS", detail: "Correctness outranks cost: caught an internal defect where one table had 68 codes across 7.23B rows while the same source array gave 601 from 47k rows." },
    { id: "anom", x: 394, y: 222, w: 146, h: 44, vx: 0, vy: 0, label: "Sparse Median", tag: "DETECTOR", detail: "Zero-billing days dragged the rolling median to zero, blinding anomaly detection on sparse services. Fixed by scoring active days only." },
    { id: "ats", x: 548, y: 212, w: 118, h: 44, vx: 0, vy: 0, label: "ATS SPOF", tag: "KNOWN LIMIT", detail: "Honest weak spot noted at eTeam: no local buffer between live requests and the ATS. Planned fix: sync locally, queue writes, drain with bounded pool." },
  ];
  G_NODES.forEach((n) => { n.hx = n.x; n.hy = n.y; });
  const EDGES = [["s3", "const"], ["const", "dpu"], ["s3", "corr"], ["const", "anom"], ["dpu", "ats"]];
  const byId = Object.fromEntries(G_NODES.map((n) => [n.id, n]));
  let activeNode = "s3", dragging = null, pulseT = 0;

  const svg = $("#dep-svg");
  svg.style.touchAction = "none";
  svg.style.cursor = "grab";

  function updatePanel() {
    const act = byId[activeNode];
    $("#graph-panel").innerHTML = `<span>NODE · ${esc(act.tag)}</span><h3>${esc(act.label)}</h3><p>${esc(act.detail)}</p><span style="margin-top:auto;opacity:0.72">Drag any node — spring physics live!</span>`;
  }
  updatePanel();

  const svgNS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs) => {
    const node = document.createElementNS(svgNS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  };
  svg.innerHTML = "";
  const edgeEls = EDGES.map(([a, b]) => {
    const line = el("line", { "stroke-width": 1.2, stroke: "rgba(24,32,51,0.22)" });
    const dot = el("circle", { r: 2.8, fill: "#2d6e5c" });
    svg.appendChild(line); svg.appendChild(dot);
    return { a, b, line, dot };
  });
  const nodeEls = G_NODES.map((n) => {
    const g = el("g", { class: "g-node", "data-g": n.id });
    const rect = el("rect", { width: n.w, height: n.h, rx: 4, "stroke-width": 1.2 });
    const txt = el("text", { x: n.w / 2, y: 26, "text-anchor": "middle", "font-family": "IBM Plex Mono", "font-size": 11, "font-weight": 500, style: "pointer-events:none;user-select:none" });
    txt.textContent = n.label;
    g.appendChild(rect); g.appendChild(txt); svg.appendChild(g);
    return { n, g, rect, txt };
  });

  function stepGraph(t) {
    pulseT = (pulseT + 0.012) % 1;
    for (let i = 0; i < G_NODES.length; i++) {
      const n = G_NODES[i];
      if (dragging === n) continue;
      const tx = n.hx + Math.sin(t * 0.001 + i * 1.4) * 5;
      const ty = n.hy + Math.cos(t * 0.0012 + i * 1.1) * 4;
      n.vx = (n.vx + (tx - n.x) * 0.06) * 0.84;
      n.vy = (n.vy + (ty - n.y) * 0.06) * 0.84;
      n.x += n.vx; n.y += n.vy;
    }

    edgeEls.forEach(({ a, b, line, dot }, k) => {
      const A = byId[a], B = byId[b];
      const hot = a === activeNode || b === activeNode;
      const pt = (pulseT + k * 0.2) % 1;
      line.setAttribute("x1", A.x.toFixed(1)); line.setAttribute("y1", A.y.toFixed(1));
      line.setAttribute("x2", B.x.toFixed(1)); line.setAttribute("y2", B.y.toFixed(1));
      line.setAttribute("stroke", hot ? "#c4502a" : "rgba(24,32,51,0.22)");
      line.setAttribute("stroke-width", hot ? "2.4" : "1.2");
      dot.setAttribute("cx", (A.x + (B.x - A.x) * pt).toFixed(1));
      dot.setAttribute("cy", (A.y + (B.y - A.y) * pt).toFixed(1));
      dot.setAttribute("r", hot ? "4" : "2.6");
      dot.setAttribute("fill", hot ? "#c4502a" : "#2d6e5c");
    });

    nodeEls.forEach(({ n, g, rect, txt }) => {
      const on = n.id === activeNode;
      g.setAttribute("transform", `translate(${(n.x - n.w / 2).toFixed(1)},${(n.y - n.h / 2).toFixed(1)})`);
      rect.setAttribute("fill", on ? "#182033" : "#f2ece0");
      rect.setAttribute("stroke", on ? "#c4502a" : "#182033");
      rect.setAttribute("stroke-width", on ? "2.2" : "1.2");
      txt.setAttribute("fill", on ? "#f2ece0" : "#182033");
    });
    requestAnimationFrame(stepGraph);
  }
  function svgPt(e) {
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 640, y: ((e.clientY - r.top) / r.height) * 300 };
  }
  svg.addEventListener("pointerdown", (e) => {
    const g = e.target.closest("[data-g]"); if (!g) return;
    dragging = byId[g.dataset.g]; activeNode = dragging.id; updatePanel();
    svg.style.cursor = "grabbing"; svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const p = svgPt(e);
    dragging.x = Math.max(70, Math.min(570, p.x));
    dragging.y = Math.max(30, Math.min(270, p.y));
  });
  const endDrag = () => { dragging = null; svg.style.cursor = "grab"; };
  svg.addEventListener("pointerup", endDrag); svg.addEventListener("pointercancel", endDrag);
  requestAnimationFrame(stepGraph);

  /* ---------- 03 Pramana Seals with stamp-press reveal ---------- */
  const SEALS = [
    ["1,221/1,222", "Backend commits since May 2026 on the pharma data platform."],
    ["860 GB", "Raw data in an internal benchmark (7.2B rows in one partition)."],
    ["13× / 2.4×", "800 DPU vs 120 DPU on identical work: faster and cheaper."],
    ["4 Regions", "Careers-page web interview (US, India, APAC, EMEA · 30–200+/mo)."],
    ["1,000+/day", "Separate US-only Telnyx phone screener (report pipeline & parts)."],
    ["8,548", "Automated tests behind one API layer (discipline, not a KPI)."],
  ];
  $("#seals").innerHTML = SEALS.map(([v, d], i) => `<div class="seal" style="opacity:0;transform:scale(1.12) rotate(${i%2?2:-2}deg);transition:opacity 450ms ease ${i*70}ms,transform 500ms cubic-bezier(0.16,1,0.3,1) ${i*70}ms"><strong>${esc(v)}</strong><p>${esc(d)}</p></div>`).join("");
  const sealObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.style.opacity = "1";
      en.target.style.transform = "scale(1) rotate(0deg)";
      sealObs.unobserve(en.target);
    });
  }, { threshold: 0.25 });
  document.querySelectorAll(".seal").forEach((s) => sealObs.observe(s));

  /* ---------- 04 Lipi Essays + Drawers ---------- */
  const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#lipi-grid").innerHTML = D.articles.map((a) => `<button type="button" class="lipi-card" data-art="${esc(a.id)}"><span>${fmtDate(a.date)} · ${a.read} min</span><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p><b>Read essay →</b></button>`).join("");
  const scrim = $("#scrim"), ed = $("#essay-d"), rd = $("#rec-d");
  const closeAll = () => { scrim.hidden = true; ed.hidden = true; rd.hidden = true; document.body.style.overflow = ""; };
  $("#lipi-grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-art]"); if (!b) return;
    const a = D.articles.find((x) => x.id === b.dataset.art); if (!a) return;
    $("#ed-meta").textContent = `${a.platform} · ${fmtDate(a.date)} · ${a.read} min`;
    $("#ed-ext").href = a.url; $("#ed-title").textContent = a.title;
    $("#ed-prose").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    ed.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  });
  $("#rec-open").addEventListener("click", () => { rd.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden"; });
  $("#ed-close").addEventListener("click", closeAll); $("#rd-close").addEventListener("click", closeAll);
  scrim.addEventListener("click", closeAll); addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
  $("#rd-body").innerHTML = D.experience.map((j) => `<div class="rj"><h3>${esc(j.role)} — ${esc(j.org)}</h3><div class="mono" style="font-size:0.66rem;color:#c4502a">${esc(j.period)} · ${esc(j.place)}</div><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`).join("");
})();
