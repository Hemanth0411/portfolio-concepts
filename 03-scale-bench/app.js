(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- LIVE BENCH PHOSPHOR OSCILLOSCOPE BACKGROUND (reacts to scroll velocity!) ---------- */
  const bgScope = document.createElement("canvas");
  bgScope.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0.42;";
  bgScope.setAttribute("aria-hidden", "true");
  document.body.prepend(bgScope);
  document.querySelector("main").style.position = "relative";
  document.querySelector("main").style.zIndex = "1";
  const bctx = bgScope.getContext("2d");
  let bW = 0, bH = 0, lastSY = scrollY, scrollVel = 0, bPhase = 0;
  function resizeBg() {
    bW = innerWidth; bH = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    bgScope.width = bW * dpr; bgScope.height = bH * dpr;
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawBg() {
    const dy = Math.abs(scrollY - lastSY);
    lastSY = scrollY;
    scrollVel += (Math.min(40, dy) - scrollVel) * 0.14;
    bPhase += 0.025 + scrollVel * 0.004;
    bctx.clearRect(0, 0, bW, bH);
    const amp = 8 + scrollVel * 1.1;
    bctx.strokeStyle = scrollVel > 12 ? "rgba(233,160,76,0.22)" : "rgba(127,209,166,0.16)";
    bctx.lineWidth = 1.4;
    bctx.beginPath();
    for (let x = 0; x <= bW; x += 6) {
      const y = bH * 0.52 + Math.sin(x * 0.008 + bPhase) * amp + Math.sin(x * 0.021 - bPhase * 1.3) * (amp * 0.35);
      x === 0 ? bctx.moveTo(x, y) : bctx.lineTo(x, y);
    }
    bctx.stroke();
    requestAnimationFrame(drawBg);
  }
  addEventListener("resize", resizeBg);
  resizeBg();
  requestAnimationFrame(drawBg);

  /* ---------- Hero Gauges with smooth count-up ---------- */
  $("#gauges").innerHTML = D.stats
    .map(
      (s) => `
      <div class="gauge">
        <div class="gauge__val"><b data-gval="${esc(s.value)}">${esc(s.value)}</b>${s.unit ? `<span>${esc(s.unit)}</span>` : ""}</div>
        <p class="gauge__lbl">${esc(s.label)}</p>
        <p class="gauge__cite">${esc(s.citation)}</p>
      </div>`
    )
    .join("");
  document.querySelectorAll("[data-gval]").forEach((el) => {
    const raw = el.dataset.gval;
    const m = raw.match(/[\d,.]+/);
    if (!m) return;
    const pre = raw.slice(0, m.index);
    const num = m[0];
    const hasComma = num.includes(",");
    const dec = num.includes(".") ? num.split(".")[1].length : 0;
    const tgt = parseFloat(num.replace(/,/g, ""));
    const t0 = performance.now();
    (function roll(now) {
      const p = Math.min(1, (now - t0) / 1000);
      const v = tgt * (1 - Math.pow(1 - p, 3));
      el.textContent = pre + (hasComma ? Math.round(v).toLocaleString("en-US") : v.toFixed(dec));
      p < 1 ? requestAnimationFrame(roll) : (el.textContent = raw);
    })(t0);
  });

  /* ---------- Exhibit 01: LIVE ROLLING S3 503 OSCILLOSCOPE ---------- */
  let s3Slots = 240, s3Mode = "inherited";
  const barHistory = Array.from({ length: 24 }, () => 30);
  let tickCount = 0;

  function updateS3Text() {
    $("#s3-slots-val").textContent = String(s3Slots);
    const dur = s3Mode === "inherited" ? 2 : 18;
    const rawRate = s3Slots / dur;
    const throttled = rawRate > 65;
    $("#s3-rate-readout").textContent = `LIVE BURST: ${Math.round(rawRate)} commits/s (${dur}s avg task)`;
    const led = $("#s3-led");
    led.textContent = throttled ? "503 SLOWDOWN · THROTTLED" : "OK · WITHIN LIMIT";
    led.className = `status-pill ${throttled ? "status-pill--vermilion" : "status-pill--sage"}`;
    $("#s3-verdict").innerHTML = throttled
      ? `<span style="color:var(--vermilion)">Commit burst exceeded safe prefix window.</span> Fix: decouple output partition count from shuffle sizing — don't shrink the cluster blindly.`
      : `<span style="color:var(--sage)">Commit rate stays calm.</span> ${s3Mode === "coalesced" ? "Explicit write sizing keeps files meaningful even on a large cluster." : "Small cluster stayed under threshold — masking the latent bug until scale-up."}`;
  }

  function stepS3Scope() {
    const dur = s3Mode === "inherited" ? 2 : 18;
    const rawRate = s3Slots / dur;
    const basePct = Math.min(96, (rawRate / 120) * 92);
    tickCount++;
    if (tickCount % 5 === 0) {
      const jitter = s3Mode === "inherited" ? (Math.random() - 0.35) * 28 : (Math.random() - 0.5) * 6;
      const next = Math.max(7, Math.min(100, basePct + jitter));
      barHistory.shift();
      barHistory.push(next);
      const barsHtml = barHistory
        .map((h) => {
          const hot = h > 54;
          const c = hot ? "var(--vermilion)" : s3Mode === "coalesced" ? "var(--sage)" : "var(--amber)";
          return `<div class="bar-item" style="height:${Math.round(h)}%;background:${c};opacity:${hot ? 0.96 : 0.84}"></div>`;
        })
        .join("");
      $("#s3-bars").innerHTML = `<div class="scope__threshold mono"><span>503 SLOWDOWN THRESHOLD</span></div>` + barsHtml;
    }
    requestAnimationFrame(stepS3Scope);
  }
  $("#s3-slots").addEventListener("input", (e) => { s3Slots = Number(e.target.value); updateS3Text(); });
  document.querySelectorAll("[data-s3-mode]").forEach((btn) =>
    btn.addEventListener("click", () => {
      s3Mode = btn.dataset.s3Mode;
      document.querySelectorAll("[data-s3-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      updateS3Text();
    })
  );
  updateS3Text();
  requestAnimationFrame(stepS3Scope);

  /* ---------- Exhibit 02: 800 DPU vs 120 DPU Ratio ---------- */
  const DPU_DATA = {
    120: { durPct: 100, durLabel: "13× slower (baseline 120 DPU)", costPct: 100, costLabel: "2.4× higher compute cost", color: "var(--vermilion)", note: "Cutting workers stretched wall time 13× — making the run 2.4× more expensive overall." },
    800: { durPct: 8, durLabel: "1× (13× faster than 120 DPU)", costPct: 42, costLabel: "1× (2.4× cheaper than 120 DPU)", color: "var(--sage)", note: "Verified on identical work. Scale UP and fix write file sizing — don't starve Spark of workers." },
  };
  function renderDpu(key) {
    const d = DPU_DATA[key];
    $("#dpu-meters").innerHTML = `
      <div class="meter"><label><span>WALL DURATION</span><span style="color:${d.color}">${d.durLabel}</span></label><div class="meter__track"><div class="meter__fill" style="width:${d.durPct}%;background:${d.color}"></div></div></div>
      <div class="meter"><label><span>RELATIVE COMPUTE COST</span><span style="color:${d.color}">${d.costLabel}</span></label><div class="meter__track"><div class="meter__fill" style="width:${d.costPct}%;background:${d.color}"></div></div></div>`;
    $("#dpu-note").textContent = d.note;
  }
  document.querySelectorAll("[data-dpu]").forEach((btn) =>
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-dpu]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderDpu(btn.dataset.dpu);
    })
  );
  renderDpu("800");

  /* ---------- Exhibit 03: Animated Sparse-Series Detector ---------- */
  const SERIES = [0, 0, 12, 0, 0, 10, 0, 0, 14, 0, 0, 11, 0, 0, 96, 98, 92];
  function renderAnom(mode) {
    const w = 380, h = 140, padX = 16, padY = 18;
    const stepX = (w - padX * 2) / (SERIES.length - 1);
    const yOf = (v) => h - padY - (v / 105) * (h - padY * 2);
    const medianVal = mode === "all" ? 0 : 11.5;
    const threshVal = mode === "all" ? 2 : 34;

    const bars = SERIES.map((v, i) => {
      const x = padX + i * stepX;
      const isJump = v > 80;
      const bh = (v / 105) * (h - padY * 2);
      const fill = isJump && mode === "active" ? "#de5d43" : isJump ? "#e9a04c" : "#4a534c";
      return `<rect x="${x - 5}" y="${h - padY - bh}" width="10" height="${Math.max(2, bh)}" rx="1.5" fill="${fill}">
        <animate attributeName="height" from="0" to="${Math.max(2, bh)}" dur="0.45s" fill="freeze"/>
        <animate attributeName="y" from="${h - padY}" to="${h - padY - bh}" dur="0.45s" fill="freeze"/>
      </rect>`;
    }).join("");

    const medY = yOf(medianVal), thY = yOf(threshVal);
    $("#anom-svg").innerHTML = `
      <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="rgba(236,233,225,0.2)"/>
      ${bars}
      <line x1="${padX}" y1="${medY}" x2="${w - padX}" y2="${medY}" stroke="#7fd1a6" stroke-width="1.5" stroke-dasharray="4 3">
        <animate attributeName="stroke-dashoffset" from="14" to="0" dur="1.4s" repeatCount="indefinite"/>
      </line>
      ${mode === "active"
        ? `<line x1="${padX}" y1="${thY}" x2="${w - padX}" y2="${thY}" stroke="#e9a04c" stroke-width="1.2" stroke-dasharray="2 2"/>
           <text x="${padX + 2}" y="${thY - 5}" fill="#e9a04c" font-family="JetBrains Mono" font-size="8.5">alert threshold (active-day MAD)</text>
           <circle cx="${padX + 14 * stepX}" cy="${yOf(96)}" r="5" fill="none" stroke="#de5d43" stroke-width="1.5"><animate attributeName="r" values="4;11;4" dur="1.3s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.1;1" dur="1.3s" repeatCount="indefinite"/></circle>`
        : `<text x="${padX + 2}" y="${medY - 6}" fill="#7fd1a6" font-family="JetBrains Mono" font-size="8.5">median = 0 (empty days dominate)</text>`}
      <text x="${w - padX - 88}" y="${yOf(98) - 4}" fill="${mode === "active" ? "#de5d43" : "#e9a04c"}" font-family="JetBrains Mono" font-size="8.5">${mode === "active" ? "FLAGGED: STEP" : "MISSED JUMP"}</text>`;

    const led = $("#anom-led");
    led.textContent = mode === "active" ? "STEP DETECTED" : "BLIND · NO ALERT";
    led.className = `status-pill ${mode === "active" ? "status-pill--vermilion" : "status-pill--sage"}`;
    $("#anom-note").textContent = mode === "active"
      ? "Scoring active days only lifted the median off zero so the real Glue step jump triggered cleanly (relative units shown)."
      : "Zero-billing days dragged the rolling median to 0, leaving sparse services invisible to the detector.";
  }
  document.querySelectorAll("[data-anom]").forEach((btn) =>
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-anom]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderAnom(btn.dataset.anom);
    })
  );
  renderAnom("active");

  /* ---------- 5-Step Pre-AI Debug Loop ---------- */
  let curDetent = 0;
  function renderDetent() {
    $("#detent-tabs").innerHTML = D.debugLoop.map((d, i) => `<button type="button" class="detent-tab" role="tab" aria-selected="${i === curDetent}" data-det="${i}"><span>STEP ${esc(d.step)}</span><b>${esc(d.key)}</b></button>`).join("");
    const active = D.debugLoop[curDetent];
    $("#detent-body").innerHTML = `<p>${esc(active.detail)}</p><div class="detent-example"><b>REAL EXAMPLE</b>${esc(active.example)}</div>`;
  }
  $("#detent-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-det]"); if (!b) return; curDetent = Number(b.dataset.det); renderDetent(); });
  renderDetent();

  /* ---------- Rest ---------- */
  $("#exp-list").innerHTML = D.experience.map((j) => `<article class="chassis exp-item"><div><p class="exp-org">${esc(j.org)}</p><p class="mono muted tiny">${esc(j.period)}</p><p class="mono muted tiny">${esc(j.place)}</p></div><div><h3>${esc(j.role)}</h3><p>${esc(j.summary)}</p><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul><div class="tags">${j.stack.map((t) => `<span>${esc(t)}</span>`).join("")}</div><p class="micro mono" style="margin-top:10px">${esc(j.officialTitle)} · ${esc(j.caveat)}</p></div></article>`).join("");
  $("#side-projects").innerHTML = D.sideProjects.map((p) => `<a class="side-row" href="${esc(p.url)}" target="_blank" rel="noopener"><h4><span>${esc(p.title)}</span><span class="mono amber" style="font-size:0.68rem">${esc(p.year)} ↗</span></h4><p>${esc(p.summary)}</p><div class="tags">${p.stack.map((t) => `<span>${esc(t)}</span>`).join("")}</div></a>`).join("");
  $("#toolkit").innerHTML = D.toolkit.map((g) => `<div class="kit-row"><b>${esc(g.group)}</b><span>${g.items.map(esc).join(" · ")}</span></div>`).join("");
  const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#articles").innerHTML = D.articles.map((a) => `<button type="button" class="chassis art" data-read="${esc(a.id)}"><span class="art__meta">${esc(a.platform)} · ${fmtDate(a.date)} · ${a.read} min</span><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p><span class="art__cta">Read report →</span></button>`).join("");
  $("#ways").innerHTML = D.ways.map((w) => `<div class="way-chip"><span>${esc(w.num)}</span><h4>${esc(w.title)}</h4><p>${esc(w.proof)}</p></div>`).join("");
  $("#community").innerHTML = `<p class="eyebrow mono">${esc(D.community.eventTitle)}</p><h3>${esc(D.community.headline)}</h3>${D.community.copy.map((p) => `<p>${esc(p)}</p>`).join("")}<p><a href="${esc(D.community.eventLink)}" target="_blank" rel="noopener">Event photos ↗</a> &nbsp;·&nbsp; <a href="${esc(D.community.club.link)}" target="_blank" rel="noopener">Skillverse demo day ↗</a></p>`;

  const toast = $("#toast"); let toastTimer = 0;
  function copyEmail() { navigator.clipboard?.writeText(D.person.email).catch(() => {}); toast.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => (toast.hidden = true), 1900); }
  $("#copy-email-hero").addEventListener("click", copyEmail);

  const readEl = $("#read"), readBg = $("#read-bg");
  const closeRead = () => { readEl.hidden = true; readBg.hidden = true; document.body.style.overflow = ""; };
  $("#articles").addEventListener("click", (e) => {
    const b = e.target.closest("[data-read]"); if (!b) return;
    const a = D.articles.find((x) => x.id === b.dataset.read); if (!a) return;
    $("#read-meta").textContent = `${a.platform} · ${fmtDate(a.date)} · ${a.read} min`;
    $("#read-ext").href = a.url; $("#read-title").textContent = a.title;
    $("#read-text").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    readEl.hidden = false; readBg.hidden = false; document.body.style.overflow = "hidden"; $("#read-close").focus();
  });
  $("#read-close").addEventListener("click", closeRead); readBg.addEventListener("click", closeRead);

  const cmd = $("#cmd"), cmdBg = $("#cmd-bg"), cmdInput = $("#cmd-input"), cmdList = $("#cmd-list");
  const ACTIONS = [
    { label: "Jump to Exhibits (01–04)", hint: "#exhibits", run: () => (location.hash = "#exhibits") },
    { label: "Jump to 5-Step Debug Loop", hint: "#loop", run: () => (location.hash = "#loop") },
    { label: "Jump to Career Record", hint: "#experience", run: () => (location.hash = "#experience") },
    { label: "Jump to Writing", hint: "#writing", run: () => (location.hash = "#writing") },
    { label: "Copy email address", hint: D.person.email, run: copyEmail },
    { label: "Open GitHub profile", hint: "external", run: () => window.open(D.person.github, "_blank", "noopener") },
    { label: "Open LinkedIn profile", hint: "external", run: () => window.open(D.person.linkedin, "_blank", "noopener") },
    { label: "Back to All 9 Concepts Gallery", hint: "index", run: () => (location.href = "../index.html") },
  ];
  function renderCmd(q = "") {
    const f = q.trim().toLowerCase();
    const hits = ACTIONS.filter((a) => (a.label + " " + a.hint).toLowerCase().includes(f));
    cmdList.innerHTML = hits.map((a, i) => `<li><button type="button" data-act="${i}">${esc(a.label)}<span>${esc(a.hint)}</span></button></li>`).join("");
    cmdList._hits = hits;
  }
  const openCmd = () => { cmd.hidden = false; cmdBg.hidden = false; cmdInput.value = ""; renderCmd(""); cmdInput.focus(); };
  const closeCmd = () => { cmd.hidden = true; cmdBg.hidden = true; };
  $("#cmd-open").addEventListener("click", openCmd); cmdBg.addEventListener("click", closeCmd);
  cmdInput.addEventListener("input", (e) => renderCmd(e.target.value));
  cmdList.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (!b) return; const act = cmdList._hits[Number(b.dataset.act)]; closeCmd(); act?.run(); });
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); cmd.hidden ? openCmd() : closeCmd(); }
    else if (e.key === "/" && cmd.hidden && readEl.hidden && document.activeElement.tagName !== "INPUT") { e.preventDefault(); openCmd(); }
    else if (e.key === "Escape") { if (!cmd.hidden) closeCmd(); if (!readEl.hidden) closeRead(); }
  });
})();
