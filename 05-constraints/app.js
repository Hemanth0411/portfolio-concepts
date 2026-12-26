(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const CHAPTERS = [
    { code: "CH 01 / 07", label: "IN ISOLATION", title: `On paper, every system<br><em>looks flawless.</em>`, copy: "I'm Hemanth Reddy Annem — backend and AI engineer in Hyderabad. Move your cursor to tilt the diorama, then scroll to watch real constraints shape it.", actions: [] },
    { code: "CH 02 / 07", label: "CONSTRAINTS ARRIVE", title: `Constraints do not limit a system.<br><em>They make it real.</em>`, copy: "Scale, existing workspaces, permissions, legacy boundaries. My first designs ignored where software had to live. Rebuilding taught me to draw the walls first.", actions: [{ label: "Read: Good System That Couldn't Exist →", essay: "good-system" }] },
    { code: "CH 03 / 07", label: "BEDROCK TO API", title: `Owned end to end —<br><em>99 Terraform files up.</em>`, copy: "Sole backend & infrastructure engineer on a pharma data platform (dev & staging): 10-stage pipeline on 860 GB raw / 7.2B rows in one partition, atomic leases, Cognito RBAC, and LLM source mapping.", actions: [{ label: "Open full record", record: true }] },
    { code: "CH 04 / 07", label: "FOUR REGIONS, ONE SWITCH", title: `One path through<br><em>four time zones.</em>`, copy: "2nd AI engineer hired by eTeam (while still in college), working on eTeam projects alongside a partner AI team. Parameterized a careers-page voice interview across US, India, APAC & EMEA (30–200+/mo; ~30% fewer 3rd-party calls) — separate from a US-only phone screener doing 1,000+ calls/day.", actions: [] },
    { code: "CH 05 / 07", label: "FAIL-CLOSED VAULT", title: `Zero grants means<br><em>zero rows escape.</em>`, copy: "Watch unauthorized packets bounce off the closed shield. Flip the gate live to release permitted rows — echoing policy-as-rows (~6.5 hrs solo) and SQL-scoped cost reads (140/141 commits).", actions: [{ label: "Flip vault gate live", vaultToggle: true }] },
    { code: "CH 06 / 07", label: "KINTSUGI · HONEST SEAMS", title: `The cracks are<br><em>where I learned.</em>`, copy: "Three published essays about trusting an AI ER schema, ignoring workspace constraints, and fighting intellectual laziness.", actions: D.articles.map((a) => ({ label: a.title, essay: a.id, ghost: true })) },
    { code: "CH 07 / 07", label: "HYDERABAD · DAWN", title: `17.385° N, 78.486° E.<br><em>Ready for what's next.</em>`, copy: "Open to backend, cloud infrastructure, and applied AI roles. BS Computer Science (4-year degree), Osmania University (2022–2026) — final year completed while working full time.", actions: [{ label: "hemanthreddyannem@gmail.com ↗", href: "mailto:hemanthreddyannem@gmail.com" }, { label: "GitHub ↗", href: D.person.github, ghost: true }, { label: "LinkedIn ↗", href: D.person.linkedin, ghost: true }] },
  ];

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mixRGB = (c1, c2, t) => `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
  const SKY = [[22, 16, 22], [36, 22, 30], [20, 30, 42], [28, 36, 48], [58, 32, 30], [134, 76, 58], [244, 232, 218]];

  const canvas = $("#cinema"), ctx = canvas.getContext("2d");
  const stage = $("#stage"), chrome = document.querySelector(".chrome");
  let W = 0, H = 0, DPR = 1, progress = 0, smoothP = 0, curCh = -1, vaultOpen = false;
  let tiltX = 0, tiltY = 0, targetTiltX = 0, targetTiltY = 0;

  // Ambient floating dust motes / stars + vault packets
  const dust = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 1.8, s: 0.1 + Math.random() * 0.4, p: Math.random() * 6.28 }));
  const vaultPackets = Array.from({ length: 18 }, (_, i) => ({ x: -160 - i * 18, y: (i % 5 - 2) * 18, vx: 2.2 + Math.random() * 0.8, bounce: false, life: 1 }));

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function isoBox(cx, cy, rx, ry, h, topC, leftC, rightC, strokeC, litWindows = 0, t = 0) {
    ctx.beginPath(); ctx.moveTo(cx, cy - h - ry); ctx.lineTo(cx + rx, cy - h); ctx.lineTo(cx, cy - h + ry); ctx.lineTo(cx - rx, cy - h); ctx.closePath();
    if (topC) { ctx.fillStyle = topC; ctx.fill(); }
    if (strokeC) { ctx.strokeStyle = strokeC; ctx.stroke(); }

    ctx.beginPath(); ctx.moveTo(cx - rx, cy - h); ctx.lineTo(cx, cy - h + ry); ctx.lineTo(cx, cy + ry); ctx.lineTo(cx - rx, cy); ctx.closePath();
    if (leftC) { ctx.fillStyle = leftC; ctx.fill(); }
    if (strokeC) { ctx.strokeStyle = strokeC; ctx.stroke(); }

    ctx.beginPath(); ctx.moveTo(cx + rx, cy - h); ctx.lineTo(cx, cy - h + ry); ctx.lineTo(cx, cy + ry); ctx.lineTo(cx + rx, cy); ctx.closePath();
    if (rightC) { ctx.fillStyle = rightC; ctx.fill(); }
    if (strokeC) { ctx.strokeStyle = strokeC; ctx.stroke(); }

    // Tiny glowing architectural windows!
    if (litWindows > 0) {
      for (let w = 0; w < litWindows; w++) {
        const f = (w + 1) / (litWindows + 1);
        const blink = 0.55 + 0.45 * Math.sin(t * 0.002 + w * 2.1);
        ctx.fillStyle = `rgba(247, 206, 130, ${blink * 0.85})`;
        ctx.fillRect(cx - rx * (1 - f) - 2, cy - h / 2 + ry * f - 3, 4, 5);
        ctx.fillRect(cx + rx * f - 2, cy - h / 2 + ry * (1 - f) - 3, 4, 5);
      }
    }
  }

  function renderChapterUI(idx) {
    const c = CHAPTERS[idx];
    $("#ch-code").textContent = c.code;
    $("#ch-label").textContent = c.label;
    const ttl = $("#ch-title"), cpy = $("#ch-copy");
    ttl.style.opacity = "0"; ttl.style.transform = "translateY(10px)";
    cpy.style.opacity = "0";
    setTimeout(() => {
      ttl.innerHTML = c.title; cpy.textContent = c.copy;
      ttl.style.transition = "opacity 360ms ease, transform 420ms cubic-bezier(0.16,1,0.3,1)";
      cpy.style.transition = "opacity 420ms ease";
      ttl.style.opacity = "1"; ttl.style.transform = "none";
      cpy.style.opacity = "0.9";
    }, 60);
    $("#ch-actions").innerHTML = c.actions.map((a) => {
      if (a.href) return `<a class="c-btn ${a.ghost ? "c-btn--ghost" : ""}" href="${esc(a.href)}" ${a.href.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${esc(a.label)}</a>`;
      if (a.essay) return `<button type="button" class="c-btn ${a.ghost ? "c-btn--ghost" : ""}" data-essay="${esc(a.essay)}">${esc(a.label)}</button>`;
      if (a.record) return `<button type="button" class="c-btn" data-open-rec="1">${esc(a.label)}</button>`;
      if (a.vaultToggle) return `<button type="button" class="c-btn" id="vault-btn">${vaultOpen ? "Close vault gate (0 rows)" : "Flip vault gate live"}</button>`;
      return "";
    }).join("");
    document.querySelectorAll("#chapter-nav button").forEach((b, i) => b.classList.toggle("is-active", i === idx));
  }

  function draw(t) {
    smoothP += (progress - smoothP) * 0.085;
    tiltX += (targetTiltX - tiltX) * 0.08;
    tiltY += (targetTiltY - tiltY) * 0.08;

    const fIdx = smoothP * (CHAPTERS.length - 1);
    const i0 = Math.min(CHAPTERS.length - 2, Math.floor(fIdx));
    const localT = clamp(fIdx - i0, 0, 1);

    ctx.fillStyle = mixRGB(SKY[i0], SKY[i0 + 1], localT);
    ctx.fillRect(0, 0, W, H);

    const isLight = smoothP > 0.85;
    stage.classList.toggle("is-light", isLight);
    stage.style.setProperty("--fg", isLight ? "#1f1716" : "#f5ede2");
    chrome.style.setProperty("--fg", isLight ? "#1f1716" : "#f5ede2");
    $("#chapter-nav").style.setProperty("--fg", isLight ? "#1f1716" : "#f5ede2");

    // Drifting stars / warm dawn dust motes
    for (const d of dust) {
      const dx = (d.x * W + Math.sin(t * 0.0005 * d.s + d.p) * 35 + tiltX * 18) % W;
      const dy = ((d.y * H - t * 0.012 * d.s + tiltY * 14) % H + H) % H;
      ctx.fillStyle = isLight ? `rgba(180,92,52,${0.18 + d.s * 0.2})` : `rgba(245,220,175,${0.15 + d.s * 0.35})`;
      ctx.beginPath(); ctx.arc(dx, dy, d.r, 0, Math.PI * 2); ctx.fill();
    }

    // Parallax center + subtle orbital sway as you scroll!
    const orbit = Math.sin(smoothP * Math.PI * 1.6) * 28;
    const ax = (W > 820 ? W * 0.67 : W * 0.5) + tiltX * 26 + orbit;
    const ay = H * 0.51 + tiltY * 16;

    // Horizon sun glow rising steadily toward Dawn!
    const sunY = lerp(H * 0.82, H * 0.36, smoothP);
    const glow = ctx.createRadialGradient(ax, sunY, 12, ax, sunY, Math.max(W, H) * 0.55);
    glow.addColorStop(0, `rgba(245, 194, 114, ${0.14 + smoothP * 0.45})`);
    glow.addColorStop(1, "rgba(245, 194, 114, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Rising architectural sun disc in late chapters
    if (smoothP > 0.62) {
      ctx.save();
      ctx.globalAlpha = clamp((smoothP - 0.62) * 2.2, 0, 0.85);
      ctx.beginPath(); ctx.arc(ax, sunY - 10, 74, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? "#e58958" : "#f2be72";
      ctx.fill();
      ctx.restore();
    }

    // Rotating isometric perspective grid!
    const scale = Math.min(1.22, Math.max(0.62, W / 1100)) * (1 + Math.sin(smoothP * Math.PI) * 0.12);
    const skew = Math.cos(smoothP * Math.PI * 1.2) * 0.14;
    const rx = 108 * scale * (1 + Math.abs(skew) * 0.35), ry = 52 * scale * (1 - Math.abs(skew) * 0.2);

    ctx.strokeStyle = isLight ? "rgba(31,23,22,0.08)" : "rgba(245,237,226,0.06)";
    ctx.lineWidth = 1;
    for (let k = -8; k <= 8; k++) {
      ctx.beginPath(); ctx.moveTo(ax + k * 54 - 380, ay + 250); ctx.lineTo(ax + k * 54 + 380, ay - 150); ctx.stroke();
    }

    // Animated wireframe -> constraints clamping walls -> glowing stacked city layers
    const floatY = Math.sin(t * 0.0018) * (1 - clamp(smoothP * 2.8, 0, 1)) * 18;
    const wallAlpha = clamp((smoothP - 0.08) * 3.5, 0, 1) * (1 - clamp((smoothP - 0.82) * 4, 0, 1));
    if (wallAlpha > 0.02) {
      const gap = lerp(120, 0, clamp((smoothP - 0.08) / 0.18, 0, 1));
      ctx.save();
      ctx.strokeStyle = `rgba(212,101,69,${wallAlpha * 0.9})`;
      ctx.setLineDash([7, 5]); ctx.lineDashOffset = -t * 0.025; ctx.lineWidth = 1.8;
      ctx.strokeRect(ax - rx * 1.48 - gap, ay - 175 * scale - gap * 0.4, rx * 2.96 + gap * 2, 275 * scale + gap);
      ctx.restore();
    }

    const stackP = clamp((smoothP - 0.14) / 0.25, 0, 1);
    const regionSpread = clamp((smoothP - 0.36) / 0.18, 0, 1) * (1 - clamp((smoothP - 0.62) / 0.14, 0, 1));
    const kintsugiAlpha = clamp((smoothP - 0.72) / 0.1, 0, 1) * (1 - clamp((smoothP - 0.9) / 0.1, 0, 1));
    const dawnCalm = clamp((smoothP - 0.84) / 0.16, 0, 1);

    const colors = [
      ["#4f5b66", "#313b44", "#252e36"],
      ["#694a42", "#4b342f", "#3a2723"],
      ["#c98c50", "#9c6838", "#7a4e28"],
      ["#4b7c74", "#365c56", "#27433f"],
      ["#e7b56a", "#be8e4b", "#966d34"],
    ];
    for (let i = 0; i < 5; i++) {
      const appear = clamp(stackP * 5 - i + 0.5, 0, 1);
      const baseH = 28 * scale;
      const yOff = ay + 68 * scale - i * (baseH + 4 + (1 - appear) * 52) - floatY + Math.sin(t * 0.001 + i) * (appear < 1 ? 4 : 0);
      if (i === 4 && smoothP < 0.14) {
        isoBox(ax, yOff - 40, rx * 0.9, ry * 0.9, 92 * scale, null, null, null, "rgba(231,181,106,0.78)", 0, t);
      } else {
        const shrink = i === 4 ? 0.7 : 1 - i * 0.04;
        const [tc, lc, rc] = colors[i];
        ctx.save();
        ctx.globalAlpha = (smoothP < 0.12 ? 0.25 : 0.96) * (1 - regionSpread * 0.3);
        isoBox(ax, yOff, rx * shrink, ry * shrink, baseH,
          dawnCalm > 0.5 ? (i === 4 ? "#d46545" : "#2f2523") : tc,
          dawnCalm > 0.5 ? "#57433e" : lc,
          dawnCalm > 0.5 ? "#3d2f2b" : rc,
          "rgba(245,237,226,0.18)", i < 4 && smoothP > 0.2 ? 3 : 0, t);
        ctx.restore();
      }
    }

    // CH4: 4 region wings WITH LIVE STREAMING DATA PACKETS!
    if (regionSpread > 0.02) {
      [[-158, -56, "US"], [158, -56, "IN"], [-158, 78, "APAC"], [158, 78, "EMEA"]].forEach(([ox, oy, lbl], k) => {
        const wx = ax + ox * scale * regionSpread, wy = ay + oy * scale * regionSpread;
        ctx.beginPath(); ctx.moveTo(ax, ay - 20 * scale); ctx.lineTo(wx, wy);
        ctx.strokeStyle = `rgba(143,209,176,${regionSpread * 0.85})`; ctx.lineWidth = 1.6; ctx.stroke();
        // Flowing packet dot along arc!
        const pt = ((t * 0.0008 + k * 0.25) % 1);
        ctx.fillStyle = "#f5c770";
        ctx.beginPath(); ctx.arc(lerp(ax, wx, pt), lerp(ay - 20 * scale, wy, pt), 4, 0, Math.PI * 2); ctx.fill();
        isoBox(wx, wy + 12, 34 * scale, 17 * scale, 17 * scale, "#8fd1b0", "#4d8a6d", "#33614c", null, 2, t);
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = "#f5ede2";
        ctx.fillText(lbl, wx - 12, wy - 20 * scale);
      });
    }

    // CH5: Live vault packet stream bouncing off closed shield OR pouring straight through!
    if (smoothP > 0.56 && smoothP < 0.78) {
      const gateX = ax;
      ctx.save();
      ctx.strokeStyle = vaultOpen ? "#8fd1b0" : "#d46545";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gateX, ay - 80 * scale); ctx.lineTo(gateX, ay + 75 * scale); ctx.stroke();
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = vaultOpen ? "#8fd1b0" : "#f5c770";
      ctx.fillText(vaultOpen ? "OPEN · GRANT VERIFIED" : "FAIL-CLOSED · 0 ROWS ESCAPE", gateX - 88, ay - 94 * scale);

      for (const p of vaultPackets) {
        p.x += p.vx;
        if (!vaultOpen && p.x > -10 && !p.bounce) { p.vx = -Math.abs(p.vx) * 0.75; p.bounce = true; }
        if (vaultOpen && p.x > 160) { p.x = -180; p.bounce = false; p.vx = 2.4; }
        if (p.bounce && p.x < -180) { p.x = -180; p.bounce = false; p.vx = 2.4; }
        ctx.fillStyle = vaultOpen ? "#8fd1b0" : p.bounce ? "#d46545" : "#e7b56a";
        ctx.beginPath(); ctx.arc(gateX + p.x, ay + p.y, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // CH6: Pulsing glowing kintsugi seams
    if (kintsugiAlpha > 0.02) {
      const pulse = 8 + 10 * Math.sin(t * 0.004);
      ctx.save();
      ctx.globalAlpha = kintsugiAlpha;
      ctx.strokeStyle = "#f5c770"; ctx.shadowColor = "#f5c770"; ctx.shadowBlur = pulse; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ax - 72 * scale, ay - 88 * scale); ctx.lineTo(ax - 22 * scale, ay - 35 * scale);
      ctx.lineTo(ax + 18 * scale, ay - 52 * scale); ctx.lineTo(ax + 68 * scale, ay + 18 * scale);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax - 22 * scale, ay - 35 * scale); ctx.lineTo(ax - 42 * scale, ay + 52 * scale); ctx.stroke();
      ctx.restore();
    }

    const snap = Math.min(CHAPTERS.length - 1, Math.round(fIdx));
    if (snap !== curCh) { curCh = snap; renderChapterUI(curCh); }
    $("#prog").style.width = `${(smoothP * 100).toFixed(1)}%`;
    requestAnimationFrame(draw);
  }

  $("#chapter-nav").innerHTML = CHAPTERS.map((c, i) => `<button type="button" data-jump="${i}" title="${esc(c.label)}"><span>0${i + 1}</span><i></i></button>`).join("");
  $("#chapter-nav").addEventListener("click", (e) => {
    const b = e.target.closest("[data-jump]"); if (!b) return;
    const maxScroll = $("#scroll-track").offsetHeight - innerHeight;
    scrollTo({ top: (Number(b.dataset.jump) / (CHAPTERS.length - 1)) * maxScroll, behavior: "smooth" });
  });
  function updateScroll() { const maxScroll = $("#scroll-track").offsetHeight - innerHeight; progress = maxScroll > 0 ? clamp(scrollY / maxScroll, 0, 1) : 0; }
  addEventListener("scroll", updateScroll, { passive: true });
  addEventListener("pointermove", (e) => { targetTiltX = (e.clientX / innerWidth - 0.5) * 1.4; targetTiltY = (e.clientY / innerHeight - 0.5) * 1.4; }, { passive: true });
  addEventListener("resize", () => { resize(); updateScroll(); });

  const scrim = $("#scrim"), eDrawer = $("#essay-drawer"), rDrawer = $("#rec-drawer");
  const closeDrawers = () => { scrim.hidden = true; eDrawer.hidden = true; rDrawer.hidden = true; document.body.style.overflow = ""; };
  const openEssay = (id) => {
    const a = D.articles.find((x) => x.id === id); if (!a) return;
    $("#e-meta").textContent = `${a.platform} · ${a.date} · ${a.read} min`;
    $("#e-ext").href = a.url; $("#e-title").textContent = a.title;
    $("#e-text").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    eDrawer.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  };
  const openRec = () => { rDrawer.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden"; };
  $("#rec-btn").addEventListener("click", openRec); $("#e-close").addEventListener("click", closeDrawers); $("#r-close").addEventListener("click", closeDrawers);
  scrim.addEventListener("click", closeDrawers); addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawers(); });
  $("#ch-actions").addEventListener("click", (e) => {
    const eb = e.target.closest("[data-essay]"); if (eb) return openEssay(eb.dataset.essay);
    if (e.target.closest("[data-open-rec]")) return openRec();
    const vb = e.target.closest("#vault-btn");
    if (vb) {
      vaultOpen = !vaultOpen;
      vaultPackets.forEach((p, i) => { p.bounce = false; p.x = -160 - i * 18; p.vx = 2.4; });
      vb.textContent = vaultOpen ? "Close vault gate (0 rows)" : "Flip vault gate live";
    }
  });
  $("#r-body").innerHTML = D.experience.map((j) => `<div class="r-job"><h3>${esc(j.role)} — <em>${esc(j.org)}</em></h3><div class="meta">${esc(j.period)} · ${esc(j.place)}</div><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`).join("") + `<p class="mono" style="font-size:0.7rem;color:#64534c">${esc(D.person.education.degree)} · ${esc(D.person.education.school)} (${esc(D.person.education.dates)})</p>`;

  resize(); updateScroll(); renderChapterUI(0); requestAnimationFrame(draw);
})();
