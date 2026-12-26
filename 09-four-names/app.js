(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Nirman-cli inspired live tree builder ---------- */
  const NODES = [
    ["01-nirmana/", "→ Build & ship", "#nirmana"],
    ["02-vishleshana/", "→ Analyze & debug", "#vishleshana"],
    ["03-pramana/", "→ Evidence seals", "#pramana"],
    ["04-lipi/", "→ Honest essays", "#lipi"],
  ];
  function runBuild() {
    $("#build-status").textContent = "BUILDING…";
    $("#tree-out").innerHTML = NODES.map(([n, d, h]) => `<a href="${h}"><span>✓ created ${n}</span><span>${d}</span></a>`).join("");
    const links = [...$("#tree-out").querySelectorAll("a")];
    links.forEach((a, i) => setTimeout(() => a.classList.add("is-in"), 160 + i * 170));
    setTimeout(() => { $("#build-status").textContent = "4 CHAPTERS READY"; }, 900);
  }
  runBuild();
  $("#build-btn").addEventListener("click", () => {
    runBuild();
    setTimeout(() => document.querySelector("#nirmana").scrollIntoView({ behavior: "smooth" }), 380);
  });

  /* ---------- 01 Nirmana Build Grid ---------- */
  const BUILDS = [
    {
      tag: "CHRYSELYS · SOLE BACKEND & INFRA",
      title: "Pharma data engineering platform",
      accent: true,
      body: "Built from scratch on AWS (dev & staging): 99 Terraform files (~10,800 lines), a 10-stage Spark/Athena pipeline over 860 GB raw / 7.2B rows in one partition, custom DynamoDB leases, fail-closed Cognito RBAC, and LLM source mapping.",
      stack: "Python · PySpark · Glue · Athena · DynamoDB · EventBridge · Terraform",
    },
    {
      tag: "ETEAM · 2-PERSON TEAM",
      title: "Voice AI in two distinct systems",
      accent: false,
      body: "Careers-page web interview (ElevenLabs) parameterized across US, India, APAC & EMEA (30–200+/mo; ~30% fewer 3rd-party calls), plus report pipeline & work on a US-only Telnyx phone screener doing 1,000+ calls/day.",
      stack: "Python · FastAPI · Cloudflare Workers · TypeScript · ElevenLabs · Telnyx",
    },
    {
      tag: "INTERNAL BUILDS · SOLO & 140/141",
      title: "Policy as rows & SQL-scoped cost",
      accent: false,
      body: "Time-bound AWS access automation (~6.5 hrs solo; deployed & demoed; pending formal review), plus a multi-account cost dashboard (Oct–Nov 2026; dev demo; Azure adapter not connected) enforcing caller grants in SQL.",
      stack: "Lambda · DynamoDB · Bedrock · FastAPI · PostgreSQL · Next.js",
    },
    {
      tag: "PUBLIC OPEN SOURCE · GITHUB",
      title: "Nirman CLI, Vishleshana & Control Room",
      accent: true,
      body: "Nirman CLI on PyPI (builds folder trees from Markdown), Vishleshana (Python dependency-graph code lens), and Railway Control Room (TypeScript deploy monitor with duplicate-deploy guards).",
      stack: "Python · PyPI · TypeScript · GraphQL · Streamlit · LLM APIs",
    },
  ];
  $("#build-grid").innerHTML = BUILDS.map(
    (b) => `<article class="b-card ${b.accent ? "b-card--accent" : ""}"><span>${esc(b.tag)}</span><h3>${esc(b.title)}</h3><p>${esc(b.body)}</p><div class="stack">${esc(b.stack)}</div></article>`
  ).join("");

  /* ---------- 02 Vishleshana Interactive Dependency Graph ---------- */
  const G_NODES = [
    { id: "s3", x: 60, y: 50, w: 145, h: 46, label: "S3 503 Burst", tag: "INCIDENT", detail: "Tiny ~10 KB files inherited shuffle sizing and committed in ~2 seconds on a bigger cluster. Decoupled output sizing and added a 0.3 s structural source test." },
    { id: "const", x: 255, y: 36, w: 155, h: 46, label: "10× Sizing Myth", tag: "DISPROVED", detail: "Four plans relied on a hardcoded multiplier. Verified two independent ways (direct reads & live row counts): one table actually shrank to 0.25×." },
    { id: "dpu", x: 455, y: 66, w: 140, h: 46, label: "800 vs 120 DPU", tag: "RATIO", detail: "Cutting workers stretched wall time 13× — making the smaller cluster 2.4× MORE expensive on identical work." },
    { id: "corr", x: 110, y: 185, w: 155, h: 46, label: "68 vs 601 Codes", tag: "CORRECTNESS", detail: "Correctness outranks cost: caught an internal defect where one table had 68 codes across 7.23B rows while the same source array gave 601 from 47k rows." },
    { id: "anom", x: 320, y: 195, w: 155, h: 46, label: "Sparse Median", tag: "DETECTOR", detail: "Zero-billing days dragged the rolling median to zero, blinding anomaly detection on sparse services. Fixed by scoring active days only." },
    { id: "ats", x: 495, y: 185, w: 120, h: 46, label: "ATS SPOF", tag: "KNOWN LIMIT", detail: "Honest weak spot noted at eTeam: no local buffer between live requests and the ATS. Planned fix: sync locally, queue writes, drain with bounded pool." },
  ];
  const EDGES = [
    ["s3", "const"], ["const", "dpu"], ["s3", "corr"], ["const", "anom"], ["dpu", "ats"],
  ];
  let activeNode = "s3";

  function renderGraph() {
    const svg = $("#dep-svg");
    const byId = Object.fromEntries(G_NODES.map((n) => [n.id, n]));
    const lines = EDGES.map(([a, b]) => {
      const A = byId[a], B = byId[b];
      const hot = a === activeNode || b === activeNode;
      return `<line x1="${A.x + A.w/2}" y1="${A.y + A.h/2}" x2="${B.x + B.w/2}" y2="${B.y + B.h/2}" stroke="${hot ? "#c4502a" : "rgba(24,32,51,0.22)"}" stroke-width="${hot ? 2.4 : 1.2}"/>`;
    }).join("");
    const nodes = G_NODES.map((n) => {
      const on = n.id === activeNode;
      return `<g class="g-node" data-g="${n.id}">
        <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="4" fill="${on ? "#182033" : "#f2ece0"}" stroke="${on ? "#c4502a" : "#182033"}" stroke-width="${on ? 2 : 1.2}"/>
        <text x="${n.x + n.w/2}" y="${n.y + 27}" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="500" fill="${on ? "#f2ece0" : "#182033"}">${esc(n.label)}</text>
      </g>`;
    }).join("");
    svg.innerHTML = lines + nodes;

    const act = byId[activeNode];
    $("#graph-panel").innerHTML = `<span>NODE · ${esc(act.tag)}</span><h3>${esc(act.label)}</h3><p>${esc(act.detail)}</p><span style="margin-top:auto;opacity:0.65">Click any node in the graph →</span>`;
  }
  $("#dep-svg").addEventListener("click", (e) => {
    const g = e.target.closest("[data-g]");
    if (!g) return;
    activeNode = g.dataset.g;
    renderGraph();
  });
  renderGraph();

  /* ---------- 03 Pramana Seals ---------- */
  const SEALS = [
    ["1,221/1,222", "Backend commits since May 2026 on the pharma data platform."],
    ["860 GB", "Raw data in an internal benchmark (7.2B rows in one partition)."],
    ["13× / 2.4×", "800 DPU vs 120 DPU on identical work: faster and cheaper."],
    ["4 Regions", "Careers-page web interview (US, India, APAC, EMEA · 30–200+/mo)."],
    ["1,000+/day", "Separate US-only Telnyx phone screener (report pipeline & parts)."],
    ["8,548", "Automated tests behind one API layer (discipline, not a KPI)."],
  ];
  $("#seals").innerHTML = SEALS.map(([v, d]) => `<div class="seal"><strong>${esc(v)}</strong><p>${esc(d)}</p></div>`).join("");

  /* ---------- 04 Lipi Essays ---------- */
  const fmtDate = (iso) =>
    new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#lipi-grid").innerHTML = D.articles
    .map((a) => `<button type="button" class="lipi-card" data-art="${esc(a.id)}"><span>${fmtDate(a.date)} · ${a.read} min</span><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p><b>Read essay →</b></button>`)
    .join("");

  /* ---------- Drawers ---------- */
  const scrim = $("#scrim"), ed = $("#essay-d"), rd = $("#rec-d");
  const closeAll = () => { scrim.hidden = true; ed.hidden = true; rd.hidden = true; document.body.style.overflow = ""; };
  $("#lipi-grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-art]");
    if (!b) return;
    const a = D.articles.find((x) => x.id === b.dataset.art);
    if (!a) return;
    $("#ed-meta").textContent = `${a.platform} · ${fmtDate(a.date)} · ${a.read} min`;
    $("#ed-ext").href = a.url;
    $("#ed-title").textContent = a.title;
    $("#ed-prose").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    ed.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  });
  $("#rec-open").addEventListener("click", () => { rd.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden"; });
  $("#ed-close").addEventListener("click", closeAll);
  $("#rd-close").addEventListener("click", closeAll);
  scrim.addEventListener("click", closeAll);
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

  $("#rd-body").innerHTML = D.experience
    .map(
      (j) => `<div class="rj"><h3>${esc(j.role)} — ${esc(j.org)}</h3><div class="mono" style="font-size:0.66rem;color:#c4502a">${esc(j.period)} · ${esc(j.place)}</div><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`
    )
    .join("");
})();
