(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- LIVE DRAFTING TABLE CANVAS (cursor crosshairs + moving orthographic pulses) ---------- */
  const draftCanvas = document.createElement("canvas");
  draftCanvas.id = "draft-canvas";
  draftCanvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;";
  document.body.prepend(draftCanvas);
  const dctx = draftCanvas.getContext("2d");
  let dW = 0, dH = 0, pmx = -999, pmy = -999;
  const pulses = Array.from({ length: 14 }, () => ({
    horiz: Math.random() > 0.45,
    pos: Math.floor(Math.random() * 14) * 96 + 32,
    t: Math.random(),
    spd: 0.0018 + Math.random() * 0.0024,
    brass: Math.random() < 0.35,
  }));
  function resizeDraft() {
    dW = innerWidth; dH = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    draftCanvas.width = dW * dpr; draftCanvas.height = dH * dpr;
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawDraft() {
    dctx.clearRect(0, 0, dW, dH);
    // Live moving blueprint pulses on orthographic lanes
    for (const p of pulses) {
      p.t = (p.t + p.spd) % 1;
      dctx.strokeStyle = p.brass ? "rgba(223,163,87,0.45)" : "rgba(122,199,224,0.36)";
      dctx.lineWidth = 1.5;
      if (p.horiz) {
        const x = p.t * (dW + 120) - 60;
        const y = p.pos % dH;
        dctx.beginPath(); dctx.moveTo(x - 42, y); dctx.lineTo(x, y); dctx.stroke();
        dctx.fillStyle = p.brass ? "#dfa357" : "#7ac7e0";
        dctx.fillRect(x - 2, y - 2, 4, 4);
      } else {
        const x = p.pos % dW;
        const y = p.t * (dH + 120) - 60;
        dctx.beginPath(); dctx.moveTo(x, y - 42); dctx.lineTo(x, y); dctx.stroke();
        dctx.fillStyle = p.brass ? "#dfa357" : "#7ac7e0";
        dctx.fillRect(x - 2, y - 2, 4, 4);
      }
    }
    // Live CAD cursor crosshair + X/Y coordinate tag
    if (pmx > 0 && pmy > 0) {
      dctx.strokeStyle = "rgba(122,199,224,0.16)";
      dctx.lineWidth = 1;
      dctx.beginPath();
      dctx.moveTo(pmx, 0); dctx.lineTo(pmx, dH);
      dctx.moveTo(0, pmy); dctx.lineTo(dW, pmy);
      dctx.stroke();
      dctx.font = '500 10px "IBM Plex Mono", monospace';
      dctx.fillStyle = "rgba(223,163,87,0.68)";
      dctx.fillText(`X:${Math.round(pmx)} Y:${Math.round(pmy + scrollY)}`, pmx + 10, pmy - 8);
    }
    requestAnimationFrame(drawDraft);
  }
  addEventListener("resize", resizeDraft);
  addEventListener("pointermove", (e) => { pmx = e.clientX; pmy = e.clientY; }, { passive: true });
  resizeDraft();
  requestAnimationFrame(drawDraft);

  /* ---------- Custom CAD Reticle Cursor (desktop fine pointers) ---------- */
  if (matchMedia("(pointer: fine)").matches) {
    document.body.classList.add("has-cad-cursor");
    const ret = document.createElement("div");
    ret.className = "cad-cursor";
    ret.innerHTML = `<span class="cad-cursor__ring"></span><span class="cad-cursor__h"></span><span class="cad-cursor__v"></span><span class="cad-cursor__dot"></span>`;
    document.body.appendChild(ret);
    let rx = -100, ry = -100, tx = -100, ty = -100;
    addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      ret.classList.toggle("is-hover", Boolean(e.target.closest("a, button, .dag-node--dual")));
    }, { passive: true });
    addEventListener("pointerleave", () => { ret.style.opacity = "0"; });
    addEventListener("pointerenter", () => { ret.style.opacity = "1"; });
    (function followCursor() {
      rx += (tx - rx) * 0.28;
      ry += (ty - ry) * 0.28;
      ret.style.transform = `translate(${(rx - 13).toFixed(1)}px, ${(ry - 13).toFixed(1)}px)`;
      requestAnimationFrame(followCursor);
    })();
  }

  /* ---------- Hero schematic toggle ---------- */
  function renderHeroDiagram(mode) {
    const svg =
      mode === "hardcoded"
        ? `<svg viewBox="0 0 380 185" fill="none" xmlns="http://www.w3.org/2000/svg">
            <text x="10" y="20" fill="#7c93a8" font-family="IBM Plex Mono" font-size="10">DUPLICATED SCRIPTS (DRIFTS OVER TIME)</text>
            ${["region_a.py", "region_b.py", "region_c.py", "region_d.py"]
              .map(
                (lbl, i) => `
              <rect x="10" y="${36 + i * 36}" width="180" height="26" fill="#182330" stroke="#e4715a" stroke-opacity="0.75"/>
              <text x="20" y="${53 + i * 36}" fill="#e6eef5" font-family="IBM Plex Mono" font-size="10">${lbl}</text>
              <line x1="190" y1="${49 + i * 36}" x2="255" y2="${49 + i * 36}" stroke="#e4715a" stroke-opacity="0.6" stroke-dasharray="4 4">
                <animate attributeName="stroke-dashoffset" from="16" to="0" dur="1.1s" repeatCount="indefinite"/>
              </line>
              <rect x="255" y="${36 + i * 36}" width="115" height="26" fill="#0d1824" stroke="#7c93a8" stroke-opacity="0.4"/>
              <text x="264" y="${53 + i * 36}" fill="#9ab0c4" font-family="IBM Plex Mono" font-size="9">hardcoded cfg</text>`
              ).join("")}
          </svg>`
        : `<svg viewBox="0 0 380 185" fill="none" xmlns="http://www.w3.org/2000/svg">
            <text x="10" y="20" fill="#7ac7e0" font-family="IBM Plex Mono" font-size="10">PARAMETERIZED BOUNDARY (LIVE FLOW)</text>
            <rect x="10" y="38" width="128" height="122" fill="#0d1824" stroke="#dfa357"/>
            <text x="22" y="58" fill="#dfa357" font-family="IBM Plex Mono" font-size="10">CONFIG DATA</text>
            <text x="22" y="82" fill="#e6eef5" font-family="IBM Plex Mono" font-size="9.5">• region_key</text>
            <text x="22" y="102" fill="#e6eef5" font-family="IBM Plex Mono" font-size="9.5">• stage_engine</text>
            <text x="22" y="122" fill="#e6eef5" font-family="IBM Plex Mono" font-size="9.5">• policy_rows</text>
            <text x="22" y="142" fill="#e6eef5" font-family="IBM Plex Mono" font-size="9.5">• sql_grants</text>
            <line x1="138" y1="99" x2="188" y2="99" stroke="#dfa357" stroke-width="1.5" stroke-dasharray="5 4">
              <animate attributeName="stroke-dashoffset" from="18" to="0" dur="0.9s" repeatCount="indefinite"/>
            </line>
            <circle r="3.5" fill="#dfa357"><animateMotion path="M138,99 L188,99" dur="1s" repeatCount="indefinite"/></circle>
            <rect x="188" y="60" width="110" height="78" fill="#142537" stroke="#7ac7e0" stroke-width="1.4"/>
            <text x="200" y="92" fill="#e6eef5" font-family="Space Grotesk" font-size="12" font-weight="600">ONE</text>
            <text x="200" y="110" fill="#7ac7e0" font-family="IBM Plex Mono" font-size="10">PIPELINE</text>
            <line x1="298" y1="99" x2="322" y2="99" stroke="#6fd3a0" stroke-width="1.5"/>
            <circle r="3.5" fill="#6fd3a0"><animateMotion path="M298,99 L322,99" dur="0.6s" repeatCount="indefinite"/></circle>
            <rect x="322" y="72" width="48" height="54" fill="rgba(111,211,160,0.12)" stroke="#6fd3a0"/>
            <text x="331" y="103" fill="#6fd3a0" font-family="IBM Plex Mono" font-size="9">OUT</text>
          </svg>`;
    $("#hero-diagram").innerHTML = svg;
    $("#hero-caption").textContent =
      mode === "hardcoded"
        ? "Four near-duplicate jobs with values baked inside script text."
        : "One shared code path driven by validated configuration.";
  }
  renderHeroDiagram("parameterized");
  document.querySelectorAll("[data-hero-mode]").forEach((btn) =>
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-hero-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderHeroDiagram(btn.dataset.heroMode);
    })
  );

  /* ---------- Stats ---------- */
  $("#stats").innerHTML = D.stats
    .map((s) => `<div class="spec-cell"><div class="spec-cell__v">${esc(s.value)}<span>${esc(s.unit)}</span></div><p class="spec-cell__l">${esc(s.label)}</p></div>`)
    .join("");

  /* ---------- BP-01: Abstracted Dual-Engine DAG WITH LIVE PACKET ANIMATION ---------- */
  const STAGES = [
    { id: "ingest", label: "ingest", dual: false, engine: "store" },
    { id: "s1", label: "stage_01", dual: true, engine: "spark" },
    { id: "s2", label: "stage_02", dual: true, engine: "spark" },
    { id: "s3", label: "stage_03", dual: true, engine: "athena" },
    { id: "s4", label: "stage_04", dual: true, engine: "spark" },
    { id: "s5", label: "stage_05", dual: false, engine: "spark" },
    { id: "s6", label: "stage_06", dual: true, engine: "spark" },
    { id: "s7", label: "stage_07", dual: true, engine: "athena" },
    { id: "publish", label: "publish", dual: false, engine: "spark" },
  ];
  let dqFailed = false;
  let flowPhase = 0;

  // Inject packet stream canvas right inside BP-01
  const dagWrap = $("#dag-stage");
  function renderDag() {
    const sparkCount = STAGES.filter((s) => s.engine === "spark").length;
    const athenaCount = STAGES.filter((s) => s.engine === "athena").length;
    dagWrap.innerHTML = `
      <canvas id="dag-stream" height="28" style="width:100%;height:28px;display:block;margin-bottom:6px"></canvas>
      <div class="dag-row">
        ${STAGES.map(
          (s, i) => `
          <div class="dag-node ${s.dual ? "dag-node--dual" : ""} ${s.engine === "athena" ? "dag-node--athena" : ""}" data-dag="${s.id}" title="${s.dual ? "Click to swap Spark / Athena" : "Fixed engine"}">
            ${esc(s.label)}<span>${esc(s.engine)}${s.dual ? " ⇄" : ""}</span>
          </div>
          ${i < STAGES.length - 1 ? `<span class="dag-arrow" style="color:${s.engine === "athena" ? "#7ac7e0" : "#dfa357"}">▸</span>` : ""}`
        ).join("")}
      </div>
      <div class="dag-leaves">
        <span class="muted">↳ detached side leaves:</span>
        <span class="leaf ${dqFailed ? "is-failed" : ""}">check_leaf_a ${dqFailed ? "· FAILED (isolated)" : "· ok"}</span>
        <span class="leaf">check_leaf_b · ok</span>
        <span class="leaf-status ${dqFailed ? "warn" : ""}">
          ${dqFailed ? "● Main stream UNAFFECTED — run COMPLETE" : "● Streaming clean — leaves detached"}
        </span>
      </div>`;
    $("#dag-summary").innerHTML = `
      <span>SPARK STAGES: <b>${sparkCount}</b></span>
      <span>ATHENA STAGES: <b>${athenaCount}</b></span>
      <span>DUAL-ENGINE PORT: <b>6 stages</b></span>
      <span>LEASES: <b>DynamoDB atomic + 2 min tick</b></span>`;
  }
  renderDag();

  function animateDagPackets() {
    const c = $("#dag-stream");
    if (c) {
      const r = c.getBoundingClientRect();
      if (r.width > 10) {
        c.width = r.width; c.height = 28;
        const g = c.getContext("2d");
        g.clearRect(0, 0, r.width, 28);
        g.strokeStyle = "rgba(145,195,228,0.18)";
        g.beginPath(); g.moveTo(0, 14); g.lineTo(r.width, 14); g.stroke();
        flowPhase = (flowPhase + 0.008) % 1;
        for (let k = 0; k < 9; k++) {
          const t = (flowPhase + k / 9) % 1;
          const x = t * r.width;
          const stageIdx = Math.min(STAGES.length - 1, Math.floor(t * STAGES.length));
          const eng = STAGES[stageIdx].engine;
          g.fillStyle = eng === "athena" ? "#7ac7e0" : eng === "store" ? "#6fd3a0" : "#dfa357";
          g.shadowColor = g.fillStyle;
          g.shadowBlur = 8;
          g.beginPath(); g.arc(x, 14, 3.6, 0, Math.PI * 2); g.fill();
        }
        if (dqFailed) {
          g.shadowBlur = 0;
          g.fillStyle = "#e4715a";
          g.font = '600 9px "IBM Plex Mono", monospace';
          g.fillText("× LEAF ERROR CONTAINED", r.width * 0.62, 9);
        }
      }
    }
    requestAnimationFrame(animateDagPackets);
  }
  animateDagPackets();

  dagWrap.addEventListener("click", (e) => {
    const node = e.target.closest("[data-dag]");
    if (!node) return;
    const s = STAGES.find((x) => x.id === node.dataset.dag);
    if (!s || !s.dual) return;
    s.engine = s.engine === "spark" ? "athena" : "spark";
    renderDag();
  });
  $("#dag-fail-toggle").addEventListener("click", (e) => {
    dqFailed = !dqFailed;
    e.currentTarget.setAttribute("aria-pressed", String(dqFailed));
    renderDag();
  });
  $("#dag-reset").addEventListener("click", () => {
    STAGES.forEach((s) => { if (s.dual) s.engine = s.id === "s3" || s.id === "s7" ? "athena" : "spark"; });
    dqFailed = false; $("#dag-fail-toggle").setAttribute("aria-pressed", "false"); renderDag();
  });

  /* ---------- BP-02 Multi-Region Config ---------- */
  const REGIONS = {
    US: { host: "api-us.ats.example", tz: "America/New_York", queue: "recruiters-us", lang: "en-US", note: "1 of 4 regions served by the same function." },
    India: { host: "api-in.ats.example", tz: "Asia/Kolkata", queue: "recruiters-in", lang: "en-IN", note: "Config swapped at runtime — zero code forks." },
    APAC: { host: "api-apac.ats.example", tz: "Asia/Singapore", queue: "recruiters-apac", lang: "en", note: "Same OTP, storage, and async recovery pipeline." },
    EMEA: { host: "api-emea.ats.example", tz: "Europe/London", queue: "recruiters-emea", lang: "en-GB", note: "Prompt tuning tracked centrally via Langfuse." },
  };
  let curRegion = "US";
  $("#region-switch").innerHTML = Object.keys(REGIONS).map((r) => `<button type="button" data-region="${r}" aria-pressed="${r === curRegion}">${r}</button>`).join("");
  function renderRegion() {
    const cfg = REGIONS[curRegion];
    $("#region-config").innerHTML = [
      `<span class="cm">// handler.py — unchanged across all 4 regions</span>`, `{`,
      `  <span class="ck">"region"</span>: <span class="cs">"${curRegion}"</span>,`,
      `  <span class="ck">"ats_base_url"</span>: <span class="cs">"https://${cfg.host}"</span>,`,
      `  <span class="ck">"timezone"</span>: <span class="cs">"${cfg.tz}"</span>,`,
      `  <span class="ck">"report_queue"</span>: <span class="cs">"${cfg.queue}"</span>,`,
      `  <span class="ck">"voice_locale"</span>: <span class="cs">"${cfg.lang}"</span>`, `}`,
    ].join("\n");
    $("#region-foot").textContent = cfg.note;
  }
  $("#region-switch").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-region]"); if (!btn) return;
    curRegion = btn.dataset.region;
    $("#region-switch").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    renderRegion();
  });
  renderRegion();

  /* ---------- BP-03 Policy as Data ---------- */
  let hasAllowRule = false;
  function renderPolicy() {
    const rules = [
      { id: "rule-01", expr: "read on dev-scratch/* (<= 2h)", effect: "ALLOW", isNew: false },
      ...(hasAllowRule ? [{ id: "rule-02", expr: "action:run on example_resource (<= 4h)", effect: "ALLOW", isNew: true }] : []),
      { id: "default", expr: "everything else", effect: "ESCALATE", isNew: false },
    ];
    $("#policy-rules").innerHTML = rules.map((r) => `<div class="rule-row ${r.isNew ? "is-new" : ""}"><span>${esc(r.id)} · ${esc(r.expr)}</span><span class="badge ${r.effect === "ALLOW" ? "badge--ok" : "badge--esc"}">${r.effect}</span></div>`).join("");
    $("#policy-req").innerHTML = `<span>req: <code>action:run</code> on <code>example_resource</code></span><span class="badge ${hasAllowRule ? "badge--ok" : "badge--esc"}">${hasAllowRule ? "AUTO-APPROVED · 4H TTL (0 DEPLOYS)" : "ESCALATED → REVIEWER + BEDROCK DRAFT"}</span>`;
    $("#policy-add").disabled = hasAllowRule;
    $("#policy-add").style.opacity = hasAllowRule ? "0.45" : "1";
  }
  $("#policy-add").addEventListener("click", () => { hasAllowRule = true; renderPolicy(); });
  $("#policy-reset").addEventListener("click", () => { hasAllowRule = false; renderPolicy(); });
  renderPolicy();

  /* ---------- BP-04 SQL Grant Scoper ---------- */
  const SAMPLE_ROWS = [
    { acct: "acct-alpha", svc: "Glue", day: "2026-10-12", units: "184 units" },
    { acct: "acct-alpha", svc: "Athena", day: "2026-10-12", units: "29 units" },
    { acct: "acct-beta", svc: "S3", day: "2026-10-12", units: "42 units" },
    { acct: "acct-beta", svc: "Lambda", day: "2026-10-12", units: "17 units" },
  ];
  const GRANTS = {
    none: { label: "No grants", where: "FALSE  /* fail-closed: 0 grants */", filter: () => false },
    alpha_glue: { label: "alpha · Glue", where: "account_id = 'acct-alpha'\n  AND service = 'Glue'", filter: (r) => r.acct === "acct-alpha" && r.svc === "Glue" },
    beta_all: { label: "beta · All", where: "account_id = 'acct-beta'", filter: (r) => r.acct === "acct-beta" },
    admin: { label: "Superadmin", where: "TRUE  /* logged to audit table */", filter: () => true },
  };
  let curGrant = "alpha_glue";
  $("#grant-switch").innerHTML = Object.entries(GRANTS).map(([k, v]) => `<button type="button" data-grant="${k}" aria-pressed="${k === curGrant}">${v.label}</button>`).join("");
  function renderGrant() {
    const g = GRANTS[curGrant];
    const rows = SAMPLE_ROWS.filter(g.filter);
    $("#sql-preview").innerHTML = [`<span class="cm">-- single query path reading cost_daily</span>`, `<span class="ck">SELECT</span> account_id, service, day, units`, `<span class="ck">FROM</span> cost_daily`, `<span class="ck">WHERE</span> ${esc(g.where)};`, `<span class="cm">-- returned ${rows.length} row(s)</span>`].join("\n");
    $("#sql-rows").innerHTML = rows.length
      ? `<table class="data-tbl"><thead><tr><th>account_id</th><th>service</th><th>day</th><th>relative</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${r.acct}</td><td>${r.svc}</td><td>${r.day}</td><td>${r.units}</td></tr>`).join("")}</tbody></table>`
      : `<div class="zero-rows">0 rows returned.<br><span class="muted">Unpermitted rows never leave Postgres.</span></div>`;
  }
  $("#grant-switch").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-grant]"); if (!btn) return;
    curGrant = btn.dataset.grant;
    $("#grant-switch").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    renderGrant();
  });
  renderGrant();

  /* Lens filter + rest */
  document.querySelectorAll("[data-lens]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const lens = btn.dataset.lens;
      document.querySelectorAll("[data-lens]").forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll("[data-tags]").forEach((el) => {
        el.classList.toggle("is-dimmed", !(lens === "all" || el.dataset.tags.split(" ").includes(lens)));
      });
    })
  );
  $("#throughline-table").innerHTML = D.configThroughLine.map((r) => `<div class="tl-row"><span class="tl-when">${esc(r.when)}</span><span class="tl-where">${esc(r.where)}</span><span class="tl-move">${esc(r.move)}</span></div>`).join("");
  $("#exp-grid").innerHTML = D.experience.map((j) => `<article class="exp-card" data-tags="${j.tags.join(" ")}"><div class="exp-card__meta"><p class="exp-card__org">${esc(j.org)}</p><p class="mono muted" style="font-size:0.72rem">${esc(j.period)}</p><p class="mono muted" style="font-size:0.7rem">${esc(j.place)}</p></div><div><h3 class="exp-card__role">${esc(j.role)}</h3><p class="exp-card__sum">${esc(j.summary)}</p><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul><div class="tags">${j.stack.map((t) => `<span>${esc(t)}</span>`).join("")}</div><p class="exp-caveat">${esc(j.officialTitle)} · ${esc(j.caveat)}</p></div></article>`).join("");
  $("#side-list").innerHTML = D.sideProjects.map((p) => `<a class="side-item" href="${esc(p.url)}" target="_blank" rel="noopener"><h4><span>${esc(p.title)}</span><span class="mono brass" style="font-size:0.68rem">${esc(p.year)} ↗</span></h4><p>${esc(p.summary)}</p><div class="tags">${p.stack.map((t) => `<span>${esc(t)}</span>`).join("")}</div></a>`).join("");
  $("#toolkit-grid").innerHTML = D.toolkit.map((g) => `<div><b>${esc(g.group)}</b><span>${g.items.map(esc).join(" · ")}</span></div>`).join("");
  const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#articles-grid").innerHTML = D.articles.map((a) => `<button type="button" class="art-card" data-art="${esc(a.id)}"><span class="art-card__meta">${esc(a.platform)} · ${fmtDate(a.date)} · ${a.read} min</span><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p><span class="art-card__cta">Open reading sheet →</span></button>`).join("");
  $("#ways-grid").innerHTML = D.ways.map((w) => `<div class="p-cell"><span>${esc(w.num)}</span><h4>${esc(w.title)}</h4><p>${esc(w.proof)}</p></div>`).join("");
  $("#community-bp").innerHTML = `<p class="spec-label">${esc(D.community.eventTitle)}</p><h3>${esc(D.community.headline)}</h3>${D.community.copy.map((p) => `<p>${esc(p)}</p>`).join("")}<p><a href="${esc(D.community.eventLink)}" target="_blank" rel="noopener">Event photos ↗</a> &nbsp;·&nbsp; <a href="${esc(D.community.club.link)}" target="_blank" rel="noopener">Skillverse demo day ↗</a></p>`;

  const modal = $("#modal"), modalBg = $("#modal-bg");
  const closeModal = () => { modal.hidden = true; modalBg.hidden = true; document.body.style.overflow = ""; };
  $("#articles-grid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-art]"); if (!btn) return;
    const a = D.articles.find((x) => x.id === btn.dataset.art); if (!a) return;
    $("#modal-meta").textContent = `${a.platform} · ${fmtDate(a.date)} · ${a.read} min read`;
    $("#modal-ext").href = a.url; $("#modal-title").textContent = a.title;
    $("#modal-text").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    modal.hidden = false; modalBg.hidden = false; document.body.style.overflow = "hidden"; $("#modal-close").focus();
  });
  $("#modal-close").addEventListener("click", closeModal);
  modalBg.addEventListener("click", closeModal);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  const stageLinks = [...document.querySelectorAll("[data-stage]")];
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      stageLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.stage === en.target.id));
    });
  }, { rootMargin: "-30% 0px -55% 0px" });
  stageLinks.forEach((a) => { const target = document.getElementById(a.dataset.stage); if (target) obs.observe(target); });
})();
