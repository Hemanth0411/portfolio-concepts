(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- 7 Scroll Cinema Chapters ---------- */
  const CHAPTERS = [
    {
      code: "CH 01 / 07",
      label: "IN ISOLATION",
      title: `On paper, every system<br><em>looks flawless.</em>`,
      copy: "I'm Hemanth Reddy Annem — backend and AI engineer in Hyderabad. Scroll down to watch how real constraints turn a clean sketch into something that actually survives.",
      actions: [],
    },
    {
      code: "CH 02 / 07",
      label: "CONSTRAINTS ARRIVE",
      title: `Constraints do not limit a system.<br><em>They make it real.</em>`,
      copy: "Scale, existing workspaces, permissions, legacy boundaries. My first designs ignored where the software had to live. Rebuilding taught me to draw the walls first.",
      actions: [{ label: "Read essay: Good System That Couldn't Exist →", essay: "good-system" }],
    },
    {
      code: "CH 03 / 07",
      label: "BUILT FROM THE BEDROCK",
      title: `Owned end to end —<br><em>99 Terraform files to API.</em>`,
      copy: "Sole backend & infrastructure engineer on a pharma data platform (dev & staging): a 10-stage pipeline tested on 860 GB raw / 7.2B rows in one partition, atomic leases, Cognito RBAC, and LLM source mapping.",
      actions: [{ label: "Open full record", record: true }],
    },
    {
      code: "CH 04 / 07",
      label: "FOUR REGIONS, ONE SWITCH",
      title: `One path through<br><em>four time zones.</em>`,
      copy: "At eTeam (2-person team), I parameterized a careers-page voice interview across US, India, APAC, and EMEA (30–200+/mo; ~30% fewer 3rd-party calls) — separate from a US-only phone screener doing 1,000+ calls/day.",
      actions: [],
    },
    {
      code: "CH 05 / 07",
      label: "THE FAIL-CLOSED VAULT",
      title: `Zero grants means<br><em>zero rows leave the floor.</em>`,
      copy: "Access rules as rows (deployed & demoed in ~6.5 hrs, pending formal review) and a multi-account cost dashboard (140/141 commits mine) enforcing caller grants inside SQL.",
      actions: [{ label: "Flip vault gate live", vaultToggle: true }],
    },
    {
      code: "CH 06 / 07",
      label: "KINTSUGI · HONEST SEAMS",
      title: `The cracks are<br><em>where I learned.</em>`,
      copy: "I write openly about trusting an AI-generated ER schema, missing workspace constraints, and fighting intellectual laziness. Pick any seam below to read the essay.",
      actions: D.articles.map((a) => ({ label: a.title, essay: a.id, ghost: true })),
    },
    {
      code: "CH 07 / 07",
      label: "HYDERABAD · DAWN",
      title: `17.385° N, 78.486° E.<br><em>Ready for what's next.</em>`,
      copy: "Open to backend, cloud infrastructure, and applied AI roles. BS Computer Science (4-year degree), Osmania University (2022–2026) — final year completed while working full time.",
      actions: [
        { label: "hemanthreddyannem@gmail.com ↗", href: "mailto:hemanthreddyannem@gmail.com" },
        { label: "GitHub ↗", href: D.person.github, ghost: true },
        { label: "LinkedIn ↗", href: D.person.linkedin, ghost: true },
      ],
    },
  ];

  /* ---------- Color interpolation helper ---------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mixRGB = (c1, c2, t) =>
    `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;

  const SKY = [
    [24, 18, 22],   // CH1 night plum
    [32, 22, 28],   // CH2 deep mulberry
    [26, 30, 38],   // CH3 steel dusk
    [34, 34, 42],   // CH4 twilight slate
    [52, 34, 32],   // CH5 terracotta ember
    [122, 74, 62],  // CH6 rose horizon
    [242, 232, 220] // CH7 warm dawn bone
  ];

  const canvas = $("#cinema");
  const ctx = canvas.getContext("2d");
  const stage = $("#stage");
  const chrome = document.querySelector(".chrome");
  let W = 0, H = 0, DPR = 1;
  let progress = 0; // 0..1 across track
  let smoothP = 0;
  let curCh = -1;
  let vaultOpen = false;

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  /* Helper: crisp isometric prism centered at (cx, cy) */
  function isoBox(cx, cy, rx, ry, h, topC, leftC, rightC, strokeC) {
    // top diamond
    ctx.beginPath();
    ctx.moveTo(cx, cy - h - ry);
    ctx.lineTo(cx + rx, cy - h);
    ctx.lineTo(cx, cy - h + ry);
    ctx.lineTo(cx - rx, cy - h);
    ctx.closePath();
    if (topC) { ctx.fillStyle = topC; ctx.fill(); }
    if (strokeC) { ctx.strokeStyle = strokeC; ctx.stroke(); }

    // left face
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy - h);
    ctx.lineTo(cx, cy - h + ry);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    if (leftC) { ctx.fillStyle = leftC; ctx.fill(); }
    if (strokeC) { ctx.strokeStyle = strokeC; ctx.stroke(); }

    // right face
    ctx.beginPath();
    ctx.moveTo(cx + rx, cy - h);
    ctx.lineTo(cx, cy - h + ry);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx + rx, cy);
    ctx.closePath();
    if (rightC) { ctx.fillStyle = rightC; ctx.fill(); }
    if (strokeC) { ctx.strokeStyle = strokeC; ctx.stroke(); }
  }

  function renderChapterUI(idx) {
    const c = CHAPTERS[idx];
    $("#ch-code").textContent = c.code;
    $("#ch-label").textContent = c.label;
    $("#ch-title").innerHTML = c.title;
    $("#ch-copy").textContent = c.copy;
    $("#ch-actions").innerHTML = c.actions
      .map((a) => {
        if (a.href) return `<a class="c-btn ${a.ghost ? "c-btn--ghost" : ""}" href="${esc(a.href)}" ${a.href.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${esc(a.label)}</a>`;
        if (a.essay) return `<button type="button" class="c-btn ${a.ghost ? "c-btn--ghost" : ""}" data-essay="${esc(a.essay)}">${esc(a.label)}</button>`;
        if (a.record) return `<button type="button" class="c-btn" data-open-rec="1">${esc(a.label)}</button>`;
        if (a.vaultToggle) return `<button type="button" class="c-btn" id="vault-btn">${vaultOpen ? "Close vault gate (0 rows)" : "Flip vault gate live"}</button>`;
        return "";
      })
      .join("");
    document.querySelectorAll("#chapter-nav button").forEach((b, i) => b.classList.toggle("is-active", i === idx));
  }

  function draw(t) {
    smoothP += (progress - smoothP) * 0.08;
    const fIdx = smoothP * (CHAPTERS.length - 1);
    const i0 = Math.min(CHAPTERS.length - 2, Math.floor(fIdx));
    const localT = clamp(fIdx - i0, 0, 1);

    // Sky background gradient transition
    const bg = mixRGB(SKY[i0], SKY[i0 + 1], localT);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Switch light text at warm dawn
    const isLight = smoothP > 0.86;
    stage.classList.toggle("is-light", isLight);
    stage.style.setProperty("--fg", isLight ? "#1f1716" : "#f5ede2");
    chrome.style.setProperty("--fg", isLight ? "#1f1716" : "#f5ede2");
    $("#chapter-nav").style.setProperty("--fg", isLight ? "#1f1716" : "#f5ede2");

    // Soft architectural horizon glow
    const sunAlpha = clamp((smoothP - 0.55) * 1.4, 0, 0.55);
    const ax = W > 820 ? W * 0.68 : W * 0.5;
    const ay = H * 0.52;
    const glow = ctx.createRadialGradient(ax, ay + 60, 10, ax, ay + 60, Math.max(W, H) * 0.55);
    glow.addColorStop(0, `rgba(231, 181, 106, ${0.12 + sunAlpha * 0.4})`);
    glow.addColorStop(1, "rgba(231, 181, 106, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Subtle blueprint isometric ground grid
    ctx.strokeStyle = isLight ? "rgba(31,23,22,0.07)" : "rgba(245,237,226,0.055)";
    ctx.lineWidth = 1;
    for (let k = -8; k <= 8; k++) {
      ctx.beginPath();
      ctx.moveTo(ax + k * 52 - 360, ay + 240);
      ctx.lineTo(ax + k * 52 + 360, ay - 140);
      ctx.stroke();
    }

    const scale = Math.min(1.15, Math.max(0.62, W / 1150));
    const rx = 105 * scale, ry = 54 * scale;

    // Animated architectural diorama responding continuously to scroll!
    const floatY = Math.sin(t * 0.0012) * (1 - clamp(smoothP * 2.5, 0, 1)) * 14;
    const stackProgress = clamp((smoothP - 0.14) / 0.25, 0, 1);
    const regionSpread = clamp((smoothP - 0.36) / 0.18, 0, 1) * (1 - clamp((smoothP - 0.62) / 0.14, 0, 1));
    const kintsugiAlpha = clamp((smoothP - 0.72) / 0.12, 0, 1) * (1 - clamp((smoothP - 0.9) / 0.1, 0, 1));
    const dawnCalm = clamp((smoothP - 0.84) / 0.16, 0, 1);

    // Constraint boundary walls closing in between CH1 -> CH2
    const wallAlpha = clamp((smoothP - 0.08) * 3.5, 0, 1) * (1 - dawnCalm * 0.5);
    if (wallAlpha > 0.02) {
      const gap = lerp(110, 0, clamp((smoothP - 0.08) / 0.18, 0, 1));
      ctx.save();
      ctx.strokeStyle = `rgba(212, 101, 69, ${wallAlpha * 0.85})`;
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ax - rx * 1.45 - gap, ay - 165 * scale - gap * 0.4, rx * 2.9 + gap * 2, 260 * scale + gap);
      ctx.restore();
    }

    // Main isometric layers snapping into real architecture
    const layers = 5;
    const layerColors = [
      ["#4f5b66", "#313b44", "#252e36"], // Terraform bedrock
      ["#694a42", "#4b342f", "#3a2723"], // Lakehouse
      ["#c98c50", "#9c6838", "#7a4e28"], // Orchestration leases
      ["#4b7c74", "#365c56", "#27433f"], // Fail-closed API
      ["#e7b56a", "#be8e4b", "#966d34"], // AI / config crown
    ];

    for (let i = 0; i < layers; i++) {
      const appear = clamp(stackProgress * 5 - i + 0.5, 0, 1);
      const baseH = 26 * scale;
      const yOffset = ay + 60 * scale - i * (baseH + 4 + (1 - appear) * 44) - floatY;

      if (i === 4 && smoothP < 0.15) {
        // Floating wireframe sketch in CH1
        isoBox(ax, yOffset - 40, rx * 0.9, ry * 0.9, 90 * scale, null, null, null, "rgba(231,181,106,0.7)");
      } else if (i < 5) {
        const shrink = i === 4 ? 0.72 : 1 - i * 0.04;
        const [tc, lc, rc] = layerColors[i];
        const alpha = smoothP < 0.12 ? 0.25 : 0.95;
        ctx.save();
        ctx.globalAlpha = alpha * (1 - regionSpread * 0.35);
        isoBox(
          ax,
          yOffset,
          rx * shrink,
          ry * shrink,
          baseH,
          dawnCalm > 0.5 ? (i === 4 ? "#d46545" : "#2f2523") : tc,
          dawnCalm > 0.5 ? "#57433e" : lc,
          dawnCalm > 0.5 ? "#3d2f2b" : rc,
          "rgba(245,237,226,0.16)"
        );
        ctx.restore();
      }
    }

    // CH4: 4-region compass wings connected to ONE central switchboard
    if (regionSpread > 0.02) {
      const dirs = [
        [-150, -50, "US"],
        [150, -50, "IN"],
        [-150, 75, "APAC"],
        [150, 75, "EMEA"],
      ];
      dirs.forEach(([ox, oy, lbl]) => {
        const wx = ax + ox * scale * regionSpread;
        const wy = ay + oy * scale * regionSpread;
        ctx.beginPath();
        ctx.moveTo(ax, ay - 20 * scale);
        ctx.lineTo(wx, wy);
        ctx.strokeStyle = `rgba(143, 209, 176, ${regionSpread * 0.9})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        isoBox(wx, wy + 10, 32 * scale, 16 * scale, 16 * scale, "#8fd1b0", "#4d8a6d", "#33614c");
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = "#f5ede2";
        ctx.fillText(lbl, wx - 12, wy - 20 * scale);
      });
    }

    // CH5: Fail-closed vault gate pulse
    if (smoothP > 0.58 && smoothP < 0.77) {
      const gAlpha = 1 - Math.abs(smoothP - 0.675) / 0.1;
      ctx.save();
      ctx.globalAlpha = clamp(gAlpha, 0, 1);
      ctx.strokeStyle = vaultOpen ? "#8fd1b0" : "#d46545";
      ctx.lineWidth = 2.2;
      const gw = 170 * scale;
      ctx.strokeRect(ax - gw / 2, ay - 65 * scale, gw, 120 * scale);
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = vaultOpen ? "#8fd1b0" : "#e7b56a";
      ctx.fillText(vaultOpen ? "GRANT VALID · ROWS RELEASED" : "NO GRANT · 0 ROWS RETURNED", ax - gw / 2 + 10, ay - 75 * scale);
      ctx.restore();
    }

    // CH6: Golden kintsugi cracks across the structure
    if (kintsugiAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = kintsugiAlpha;
      ctx.strokeStyle = "#f5c770";
      ctx.shadowColor = "#f5c770";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ax - 70 * scale, ay - 85 * scale);
      ctx.lineTo(ax - 22 * scale, ay - 35 * scale);
      ctx.lineTo(ax + 16 * scale, ay - 52 * scale);
      ctx.lineTo(ax + 65 * scale, ay + 18 * scale);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax - 22 * scale, ay - 35 * scale);
      ctx.lineTo(ax - 38 * scale, ay + 48 * scale);
      ctx.stroke();
      ctx.restore();
    }

    // Active chapter sync
    const snapIdx = Math.min(CHAPTERS.length - 1, Math.round(fIdx));
    if (snapIdx !== curCh) {
      curCh = snapIdx;
      renderChapterUI(curCh);
    }

    $("#prog").style.width = `${(smoothP * 100).toFixed(1)}%`;
    requestAnimationFrame(draw);
  }

  /* ---------- Scroll listener & chapter rail ---------- */
  $("#chapter-nav").innerHTML = CHAPTERS.map(
    (c, i) => `<button type="button" data-jump="${i}" title="${esc(c.label)}"><span>0${i + 1}</span><i></i></button>`
  ).join("");

  $("#chapter-nav").addEventListener("click", (e) => {
    const b = e.target.closest("[data-jump]");
    if (!b) return;
    const i = Number(b.dataset.jump);
    const maxScroll = $("#scroll-track").offsetHeight - innerHeight;
    scrollTo({ top: (i / (CHAPTERS.length - 1)) * maxScroll, behavior: "smooth" });
  });

  function updateScroll() {
    const maxScroll = $("#scroll-track").offsetHeight - innerHeight;
    progress = maxScroll > 0 ? clamp(scrollY / maxScroll, 0, 1) : 0;
  }
  addEventListener("scroll", updateScroll, { passive: true });
  addEventListener("resize", () => { resize(); updateScroll(); });

  /* ---------- Interactive action delegation ---------- */
  const scrim = $("#scrim"), eDrawer = $("#essay-drawer"), rDrawer = $("#rec-drawer");
  const closeDrawers = () => { scrim.hidden = true; eDrawer.hidden = true; rDrawer.hidden = true; document.body.style.overflow = ""; };
  const openEssay = (id) => {
    const a = D.articles.find((x) => x.id === id);
    if (!a) return;
    $("#e-meta").textContent = `${a.platform} · ${a.date} · ${a.read} min`;
    $("#e-ext").href = a.url;
    $("#e-title").textContent = a.title;
    $("#e-text").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    eDrawer.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  };
  const openRec = () => {
    rDrawer.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  };
  $("#rec-btn").addEventListener("click", openRec);
  $("#e-close").addEventListener("click", closeDrawers);
  $("#r-close").addEventListener("click", closeDrawers);
  scrim.addEventListener("click", closeDrawers);
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawers(); });

  $("#ch-actions").addEventListener("click", (e) => {
    const eb = e.target.closest("[data-essay]");
    if (eb) return openEssay(eb.dataset.essay);
    if (e.target.closest("[data-open-rec]")) return openRec();
    const vb = e.target.closest("#vault-btn");
    if (vb) {
      vaultOpen = !vaultOpen;
      vb.textContent = vaultOpen ? "Close vault gate (0 rows)" : "Flip vault gate live";
    }
  });

  $("#r-body").innerHTML = D.experience
    .map(
      (j) => `
      <div class="r-job">
        <h3>${esc(j.role)} — <em>${esc(j.org)}</em></h3>
        <div class="meta">${esc(j.period)} · ${esc(j.place)}</div>
        <ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
      </div>`
    )
    .join("") + `<p class="mono" style="font-size:0.7rem;color:#64534c">${esc(D.person.education.degree)} · ${esc(D.person.education.school)} (${esc(D.person.education.dates)})</p>`;

  resize();
  updateScroll();
  renderChapterUI(0);
  requestAnimationFrame(draw);
})();

