(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Hero schematic toggle ---------- */
  function renderHeroDiagram(mode) {
    const svg =
      mode === "hardcoded"
        ? `<svg viewBox="0 0 380 185" fill="none" xmlns="http://www.w3.org/2000/svg">
            <text x="10" y="20" fill="#7c93a8" font-family="IBM Plex Mono" font-size="10">DUPLICATED SCRIPTS (DRIFTS OVER TIME)</text>
            ${["us_job.py", "in_job.py", "apac_job.py", "emea_job.py"]
              .map(
                (lbl, i) => `
              <rect x="10" y="${36 + i * 36}" width="180" height="26" fill="#182330" stroke="#e4715a" stroke-opacity="0.7"/>
              <text x="20" y="${53 + i * 36}" fill="#e6eef5" font-family="IBM Plex Mono" font-size="10">${lbl}</text>
              <line x1="190" y1="${49 + i * 36}" x2="255" y2="${49 + i * 36}" stroke="#e4715a" stroke-opacity="0.5" stroke-dasharray="3 3"/>
              <rect x="255" y="${36 + i * 36}" width="115" height="26" fill="#0d1824" stroke="#7c93a8" stroke-opacity="0.4"/>
              <text x="264" y="${53 + i * 36}" fill="#9ab0c4" font-family="IBM Plex Mono" font-size="9">hardcoded cfg</text>`
              )
              .join("")}
          </svg>`
        : `<svg viewBox="0 0 380 185" fill="none" xmlns="http://www.w3.org/2000/svg">
            <text x="10" y="20" fill="#7ac7e0" font-family="IBM Plex Mono" font-size="10">PARAMETERIZED BOUNDARY (SAFE TO EXTEND)</text>
            <rect x="10" y="38" width="128" height="122" fill="#0d1824" stroke="#dfa357"/>
            <text x="22" y="58" fill="#dfa357" font-family="IBM Plex Mono" font-size="10">CONFIG DATA</text>
            <text x="22" y="82" fill="#e6eef5" font-family="IBM Plex Mono" font-size="9.5">• region_key</text>
            <text x="22" y="102" fill="#e6eef5" font-family="IBM Plex Mono" font-size="9.5">• stage_engine</text>
            <text x="22" y="122" fill="#e6eef5" font-family="IBM Plex Mono" font-size="9.5">• policy_rows</text>
            <text x="22" y="142" fill="#e6eef5" font-family="IBM Plex Mono" font-size="9.5">• sql_grants</text>
            <line x1="138" y1="99" x2="188" y2="99" stroke="#dfa357" stroke-width="1.5"/>
            <polygon points="188,99 181,95 181,103" fill="#dfa357"/>
            <rect x="188" y="60" width="110" height="78" fill="#142537" stroke="#7ac7e0" stroke-width="1.4"/>
            <text x="200" y="92" fill="#e6eef5" font-family="Space Grotesk" font-size="12" font-weight="600">ONE</text>
            <text x="200" y="110" fill="#7ac7e0" font-family="IBM Plex Mono" font-size="10">PIPELINE</text>
            <line x1="298" y1="99" x2="322" y2="99" stroke="#6fd3a0" stroke-width="1.5"/>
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

  /* ---------- Stats Strip ---------- */
  $("#stats").innerHTML = D.stats
    .map(
      (s) => `
      <div class="spec-cell">
        <div class="spec-cell__v">${esc(s.value)}<span>${esc(s.unit)}</span></div>
        <p class="spec-cell__l">${esc(s.label)}</p>
      </div>`
    )
    .join("");

  /* ---------- BP-01: Abstracted Dual-Engine DAG Pattern ---------- */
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

  function renderDag() {
    const sparkCount = STAGES.filter((s) => s.engine === "spark").length;
    const athenaCount = STAGES.filter((s) => s.engine === "athena").length;
    $("#dag-stage").innerHTML = `
      <div class="dag-row">
        ${STAGES.map(
          (s, i) => `
          <div class="dag-node ${s.dual ? "dag-node--dual" : ""} ${s.engine === "athena" ? "dag-node--athena" : ""}" data-dag="${s.id}" title="${s.dual ? "Click to toggle Spark / Athena" : "Fixed engine"}">
            ${esc(s.label)}
            <span>${esc(s.engine)}${s.dual ? " ⇄" : ""}</span>
          </div>
          ${i < STAGES.length - 1 ? `<span class="dag-arrow" aria-hidden="true">→</span>` : ""}`
        ).join("")}
      </div>
      <div class="dag-leaves">
        <span class="muted">↳ detached side leaves:</span>
        <span class="leaf ${dqFailed ? "is-failed" : ""}">check_leaf_a ${dqFailed ? "· FAILED" : "· ok"}</span>
        <span class="leaf">check_leaf_b · ok</span>
        <span class="leaf-status ${dqFailed ? "warn" : ""}">
          ${dqFailed ? "Run status: COMPLETE (leaf failure isolated)" : "Run status: COMPLETE (nothing depends on leaves)"}
        </span>
      </div>`;

    $("#dag-summary").innerHTML = `
      <span>SPARK STAGES: <b>${sparkCount}</b></span>
      <span>ATHENA STAGES: <b>${athenaCount}</b></span>
      <span>DUAL-ENGINE PORT: <b>6 stages</b></span>
      <span>LEASES: <b>DynamoDB atomic + 2 min tick</b></span>`;
  }

  $("#dag-stage").addEventListener("click", (e) => {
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
    STAGES.forEach((s) => {
      if (s.dual) s.engine = s.id === "s3" || s.id === "s7" ? "athena" : "spark";
    });
    dqFailed = false;
    $("#dag-fail-toggle").setAttribute("aria-pressed", "false");
    renderDag();
  });
  renderDag();

  /* ---------- BP-02: Multi-Region Config Switch ---------- */
  const REGIONS = {
    US: { host: "api-us.ats.example", tz: "America/New_York", queue: "recruiters-us", lang: "en-US", note: "1 of 4 regions served by the same function." },
    India: { host: "api-in.ats.example", tz: "Asia/Kolkata", queue: "recruiters-in", lang: "en-IN", note: "Config swapped at runtime — zero code forks." },
    APAC: { host: "api-apac.ats.example", tz: "Asia/Singapore", queue: "recruiters-apac", lang: "en", note: "Same OTP, storage, and async recovery pipeline." },
    EMEA: { host: "api-emea.ats.example", tz: "Europe/London", queue: "recruiters-emea", lang: "en-GB", note: "Prompt tuning tracked centrally via Langfuse." },
  };
  let curRegion = "US";
  $("#region-switch").innerHTML = Object.keys(REGIONS)
    .map((r) => `<button type="button" data-region="${r}" aria-pressed="${r === curRegion}">${r}</button>`)
    .join("");
  function renderRegion() {
    const cfg = REGIONS[curRegion];
    $("#region-config").innerHTML = [
      `<span class="cm">// handler.py — unchanged across all 4 regions</span>`,
      `{`,
      `  <span class="ck">"region"</span>: <span class="cs">"${curRegion}"</span>,`,
      `  <span class="ck">"ats_base_url"</span>: <span class="cs">"https://${cfg.host}"</span>,`,
      `  <span class="ck">"timezone"</span>: <span class="cs">"${cfg.tz}"</span>,`,
      `  <span class="ck">"report_queue"</span>: <span class="cs">"${cfg.queue}"</span>,`,
      `  <span class="ck">"voice_locale"</span>: <span class="cs">"${cfg.lang}"</span>`,
      `}`,
    ].join("\n");
    $("#region-foot").textContent = cfg.note;
  }
  $("#region-switch").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-region]");
    if (!btn) return;
    curRegion = btn.dataset.region;
    $("#region-switch")
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    renderRegion();
  });
  renderRegion();

  /* ---------- BP-03: Policy as Data ---------- */
  let hasAllowRule = false;
  function renderPolicy() {
    const rules = [
      { id: "rule-01", expr: "s3:GetObject on dev-scratch/* (<= 2h)", effect: "ALLOW", isNew: false },
      ...(hasAllowRule
        ? [{ id: "rule-02", expr: "action:run on example_resource (<= 4h)", effect: "ALLOW", isNew: true }]
        : []),
      { id: "default", expr: "everything else", effect: "ESCALATE", isNew: false },
    ];
    $("#policy-rules").innerHTML = rules
      .map(
        (r) => `
        <div class="rule-row ${r.isNew ? "is-new" : ""}">
          <span>${esc(r.id)} · ${esc(r.expr)}</span>
          <span class="badge ${r.effect === "ALLOW" ? "badge--ok" : "badge--esc"}">${r.effect}</span>
        </div>`
      )
      .join("");
    $("#policy-req").innerHTML = `
      <span>req: <code>action:run</code> on <code>example_resource</code></span>
      <span class="badge ${hasAllowRule ? "badge--ok" : "badge--esc"}">
        ${hasAllowRule ? "AUTO-APPROVED · 4H TTL (0 DEPLOYS)" : "ESCALATED → REVIEWER + BEDROCK DRAFT"}
      </span>`;
    $("#policy-add").disabled = hasAllowRule;
    $("#policy-add").style.opacity = hasAllowRule ? "0.45" : "1";
  }
  $("#policy-add").addEventListener("click", () => {
    hasAllowRule = true;
    renderPolicy();
  });
  $("#policy-reset").addEventListener("click", () => {
    hasAllowRule = false;
    renderPolicy();
  });
  renderPolicy();

  /* ---------- BP-04: SQL Grant Scoper ---------- */
  const SAMPLE_ROWS = [
    { acct: "acct-alpha", svc: "Glue", day: "2026-10-12", units: "184 units" },
    { acct: "acct-alpha", svc: "Athena", day: "2026-10-12", units: "29 units" },
    { acct: "acct-beta", svc: "S3", day: "2026-10-12", units: "42 units" },
    { acct: "acct-beta", svc: "Lambda", day: "2026-10-12", units: "17 units" },
  ];
  const GRANTS = {
    none: { label: "No grants", where: "FALSE  /* fail-closed: 0 grants */", filter: () => false },
    alpha_glue: {
      label: "alpha · Glue",
      where: "account_id = 'acct-alpha'\n  AND service = 'Glue'",
      filter: (r) => r.acct === "acct-alpha" && r.svc === "Glue",
    },
    beta_all: {
      label: "beta · All",
      where: "account_id = 'acct-beta'",
      filter: (r) => r.acct === "acct-beta",
    },
    admin: {
      label: "Superadmin",
      where: "TRUE  /* logged to audit table */",
      filter: () => true,
    },
  };
  let curGrant = "alpha_glue";
  $("#grant-switch").innerHTML = Object.entries(GRANTS)
    .map(([k, v]) => `<button type="button" data-grant="${k}" aria-pressed="${k === curGrant}">${v.label}</button>`)
    .join("");

  function renderGrant() {
    const g = GRANTS[curGrant];
    const rows = SAMPLE_ROWS.filter(g.filter);
    $("#sql-preview").innerHTML = [
      `<span class="cm">-- single query path reading cost_daily</span>`,
      `<span class="ck">SELECT</span> account_id, service, day, units`,
      `<span class="ck">FROM</span> cost_daily`,
      `<span class="ck">WHERE</span> ${esc(g.where)};`,
      `<span class="cm">-- returned ${rows.length} row(s)</span>`,
    ].join("\n");
    $("#sql-rows").innerHTML = rows.length
      ? `<table class="data-tbl"><thead><tr><th>account_id</th><th>service</th><th>day</th><th>relative</th></tr></thead><tbody>${rows
          .map((r) => `<tr><td>${r.acct}</td><td>${r.svc}</td><td>${r.day}</td><td>${r.units}</td></tr>`)
          .join("")}</tbody></table>`
      : `<div class="zero-rows">0 rows returned.<br><span class="muted">Unpermitted rows never leave Postgres.</span></div>`;
  }
  $("#grant-switch").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-grant]");
    if (!btn) return;
    curGrant = btn.dataset.grant;
    $("#grant-switch")
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    renderGrant();
  });
  renderGrant();

  /* ---------- Role Lens Filter ---------- */
  document.querySelectorAll("[data-lens]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const lens = btn.dataset.lens;
      document.querySelectorAll("[data-lens]").forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll("[data-tags]").forEach((el) => {
        const match = lens === "all" || el.dataset.tags.split(" ").includes(lens);
        el.classList.toggle("is-dimmed", !match);
      });
    })
  );

  /* ---------- Through-line, Experience, Side, Toolkit, Writing, Ways, Community ---------- */
  $("#throughline-table").innerHTML = D.configThroughLine
    .map(
      (r) => `
      <div class="tl-row">
        <span class="tl-when">${esc(r.when)}</span>
        <span class="tl-where">${esc(r.where)}</span>
        <span class="tl-move">${esc(r.move)}</span>
      </div>`
    )
    .join("");

  $("#exp-grid").innerHTML = D.experience
    .map(
      (j) => `
      <article class="exp-card" data-tags="${j.tags.join(" ")}">
        <div class="exp-card__meta">
          <p class="exp-card__org">${esc(j.org)}</p>
          <p class="mono muted" style="font-size:0.72rem">${esc(j.period)}</p>
          <p class="mono muted" style="font-size:0.7rem">${esc(j.place)}</p>
        </div>
        <div>
          <h3 class="exp-card__role">${esc(j.role)}</h3>
          <p class="exp-card__sum">${esc(j.summary)}</p>
          <ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
          <div class="tags">${j.stack.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          <p class="exp-caveat">${esc(j.officialTitle)} · ${esc(j.caveat)}</p>
        </div>
      </article>`
    )
    .join("");

  $("#side-list").innerHTML = D.sideProjects
    .map(
      (p) => `
      <a class="side-item" href="${esc(p.url)}" target="_blank" rel="noopener">
        <h4><span>${esc(p.title)}</span><span class="mono brass" style="font-size:0.68rem">${esc(p.year)} ↗</span></h4>
        <p>${esc(p.summary)}</p>
        <div class="tags">${p.stack.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      </a>`
    )
    .join("");

  $("#toolkit-grid").innerHTML = D.toolkit
    .map((g) => `<div><b>${esc(g.group)}</b><span>${g.items.map(esc).join(" · ")}</span></div>`)
    .join("");

  const fmtDate = (iso) =>
    new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  $("#articles-grid").innerHTML = D.articles
    .map(
      (a) => `
      <button type="button" class="art-card" data-art="${esc(a.id)}">
        <span class="art-card__meta">${esc(a.platform)} · ${fmtDate(a.date)} · ${a.read} min</span>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.summary)}</p>
        <span class="art-card__cta">Open reading sheet →</span>
      </button>`
    )
    .join("");

  $("#ways-grid").innerHTML = D.ways
    .map(
      (w) => `
      <div class="p-cell">
        <span>${esc(w.num)}</span>
        <h4>${esc(w.title)}</h4>
        <p>${esc(w.proof)}</p>
      </div>`
    )
    .join("");

  $("#community-bp").innerHTML = `
    <p class="spec-label">${esc(D.community.eventTitle)}</p>
    <h3>${esc(D.community.headline)}</h3>
    ${D.community.copy.map((p) => `<p>${esc(p)}</p>`).join("")}
    <p><a href="${esc(D.community.eventLink)}" target="_blank" rel="noopener">Event photos ↗</a> &nbsp;·&nbsp; <a href="${esc(D.community.club.link)}" target="_blank" rel="noopener">Skillverse demo day ↗</a></p>`;

  /* ---------- Modal essay reader ---------- */
  const modal = $("#modal");
  const modalBg = $("#modal-bg");
  const closeModal = () => {
    modal.hidden = true;
    modalBg.hidden = true;
    document.body.style.overflow = "";
  };
  $("#articles-grid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-art]");
    if (!btn) return;
    const a = D.articles.find((x) => x.id === btn.dataset.art);
    if (!a) return;
    $("#modal-meta").textContent = `${a.platform} · ${fmtDate(a.date)} · ${a.read} min read`;
    $("#modal-ext").href = a.url;
    $("#modal-title").textContent = a.title;
    $("#modal-text").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    modal.hidden = false;
    modalBg.hidden = false;
    document.body.style.overflow = "hidden";
    $("#modal-close").focus();
  });
  $("#modal-close").addEventListener("click", closeModal);
  modalBg.addEventListener("click", closeModal);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  /* ---------- Scroll stage spy ---------- */
  const stageLinks = [...document.querySelectorAll("[data-stage]")];
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        stageLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.stage === en.target.id));
      });
    },
    { rootMargin: "-30% 0px -55% 0px" }
  );
  stageLinks.forEach((a) => {
    const target = document.getElementById(a.dataset.stage);
    if (target) obs.observe(target);
  });
})();

