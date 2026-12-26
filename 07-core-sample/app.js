(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Interactive Frost Pane WITH shimmering hex crystals & warm thermal glow ---------- */
  const frost = $("#frost");
  const fctx = frost.getContext("2d");
  const thawBtn = $("#thaw-btn");
  const frostHint = $("#frost-hint");
  let cleared = false;

  function drawHex(x, y, r, a) {
    fctx.save();
    fctx.translate(x, y);
    fctx.strokeStyle = `rgba(255,255,255,${a})`;
    fctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      fctx.rotate(Math.PI / 3);
      fctx.beginPath(); fctx.moveTo(0, 0); fctx.lineTo(0, -r); fctx.stroke();
      fctx.beginPath(); fctx.moveTo(0, -r * 0.6); fctx.lineTo(-r * 0.22, -r * 0.8); fctx.stroke();
      fctx.beginPath(); fctx.moveTo(0, -r * 0.6); fctx.lineTo(r * 0.22, -r * 0.8); fctx.stroke();
    }
    fctx.restore();
  }

  function paintFrost() {
    const r = frost.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    frost.width = r.width * dpr; frost.height = r.height * dpr;
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fctx.globalCompositeOperation = "source-over";
    const g = fctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, "rgba(214,234,246,0.78)"); g.addColorStop(1, "rgba(170,208,230,0.84)");
    fctx.fillStyle = g; fctx.fillRect(0, 0, r.width, r.height);
    for (let i = 0; i < 42; i++) drawHex(Math.random() * r.width, Math.random() * r.height, 8 + Math.random() * 14, 0.22 + Math.random() * 0.28);
    for (let i = 0; i < 380; i++) {
      fctx.fillStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.45})`;
      fctx.beginPath(); fctx.arc(Math.random() * r.width, Math.random() * r.height, Math.random() * 2 + 0.4, 0, Math.PI * 2); fctx.fill();
    }
    fctx.globalCompositeOperation = "destination-out";
    const hole = fctx.createRadialGradient(r.width / 2, r.height / 2, 16, r.width / 2, r.height / 2, Math.min(r.width, r.height) * 0.34);
    hole.addColorStop(0, "rgba(0,0,0,0.92)"); hole.addColorStop(1, "rgba(0,0,0,0)");
    fctx.fillStyle = hole; fctx.fillRect(0, 0, r.width, r.height);
  }

  function meltAt(clientX, clientY) {
    if (cleared) return;
    const rect = frost.getBoundingClientRect();
    const x = clientX - rect.left, y = clientY - rect.top;
    fctx.globalCompositeOperation = "destination-out";
    const rad = fctx.createRadialGradient(x, y, 8, x, y, 105);
    rad.addColorStop(0, "rgba(0,0,0,0.75)"); rad.addColorStop(1, "rgba(0,0,0,0)");
    fctx.fillStyle = rad; fctx.beginPath(); fctx.arc(x, y, 105, 0, Math.PI * 2); fctx.fill();
    frostHint.style.opacity = "0";
  }
  frost.addEventListener("pointermove", (e) => meltAt(e.clientX, e.clientY));
  frost.addEventListener("pointerdown", (e) => meltAt(e.clientX, e.clientY));
  thawBtn.addEventListener("click", () => {
    cleared = !cleared; frost.classList.toggle("is-cleared", cleared);
    thawBtn.textContent = cleared ? "Re-freeze frost" : "Melt all frost";
    frostHint.style.opacity = cleared ? "0" : "1";
    if (!cleared) paintFrost();
  });

  /* ---------- LIVING GLACIER: God-rays + cursor-swirling bubbles + fracture crack + bedrock embers ---------- */
  const gCanvas = $("#glacier"), gctx = gCanvas.getContext("2d");
  const hud = $("#hud"), gauge = $("#depth-gauge");
  let W = 0, H = 0, DPR = 1, p = 0, mx = -999, my = -999;

  const bubbles = Array.from({ length: 110 }, () => ({
    x: Math.random(), y: Math.random(), r: 1 + Math.random() * 4.5,
    speed: 0.00018 + Math.random() * 0.0006, a: 0.09 + Math.random() * 0.3,
    drift: Math.random() * 6.28, ox: 0, oy: 0,
  }));
  const embers = Array.from({ length: 40 }, () => ({
    x: Math.random(), y: Math.random(), r: 1.2 + Math.random() * 2.2,
    vy: 0.0008 + Math.random() * 0.0014, p: Math.random() * 6.28,
  }));
  const STOPS = [[200, 225, 238], [82, 152, 186], [24, 80, 118], [10, 34, 58], [6, 14, 24]];
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function resizeGlacier() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    gCanvas.width = W * DPR; gCanvas.height = H * DPR;
    gctx.setTransform(dprScale(DPR), 0, 0, dprScale(DPR), 0, 0);
    paintFrost();
  }
  const dprScale = (v) => v;

  function renderGlacier(t) {
    const max = document.documentElement.scrollHeight - innerHeight;
    p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;

    const scaled = p * (STOPS.length - 1);
    const i0 = Math.min(STOPS.length - 2, Math.floor(scaled));
    const lt = scaled - i0;
    const cTop = `rgb(${Math.round(lerp(STOPS[i0][0], STOPS[i0+1][0], lt))},${Math.round(lerp(STOPS[i0][1], STOPS[i0+1][1], lt))},${Math.round(lerp(STOPS[i0][2], STOPS[i0+1][2], lt))})`;
    const cBot = `rgb(${Math.max(4, Math.round(lerp(STOPS[i0][0], STOPS[i0+1][0], lt) - 24))},${Math.max(9, Math.round(lerp(STOPS[i0][1], STOPS[i0+1][1], lt) - 22))},${Math.max(18, Math.round(lerp(STOPS[i0][2], STOPS[i0+1][2], lt) - 18))})`;
    const grad = gctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, cTop); grad.addColorStop(1, cBot);
    gctx.fillStyle = grad; gctx.fillRect(0, 0, W, H);

    // Swaying caustic god-rays pouring down from the icy surface!
    const rayAlpha = clamp(1 - p * 1.15, 0.08, 0.34);
    for (let k = 0; k < 5; k++) {
      const rx = W * (0.14 + k * 0.18) + Math.sin(t * 0.0005 + k * 1.3) * 45;
      const rg = gctx.createLinearGradient(rx, 0, rx + 90, H * 0.88);
      rg.addColorStop(0, `rgba(218, 244, 255, ${rayAlpha})`);
      rg.addColorStop(1, "rgba(218, 244, 255, 0)");
      gctx.fillStyle = rg;
      gctx.beginPath();
      gctx.moveTo(rx - 30, 0); gctx.lineTo(rx + 42, 0);
      gctx.lineTo(rx + 150, H); gctx.lineTo(rx + 20, H);
      gctx.closePath(); gctx.fill();
    }

    // Drifting glacial strata waves
    gctx.strokeStyle = "rgba(220,242,252,0.1)"; gctx.lineWidth = 1;
    const offset = (scrollY * 0.4) % 130;
    for (let y = -offset; y < H + 130; y += 130) {
      gctx.beginPath(); gctx.moveTo(0, y);
      gctx.bezierCurveTo(W * 0.3, y + 22, W * 0.65, y - 18, W, y + 8);
      gctx.stroke();
    }

    // Live shimmering ice-fracture crack inside the Fracture Zone (~0.42–0.62 depth)
    const fracA = 1 - Math.abs(p - 0.5) / 0.14;
    if (fracA > 0.02) {
      gctx.save();
      gctx.globalAlpha = clamp(fracA, 0, 0.85);
      gctx.strokeStyle = "#d9f4ff"; gctx.shadowColor = "#9dd4e8"; gctx.shadowBlur = 10; gctx.lineWidth = 1.6;
      gctx.beginPath();
      gctx.moveTo(W * 0.42, 0); gctx.lineTo(W * 0.46, H * 0.28);
      gctx.lineTo(W * 0.53, H * 0.42); gctx.lineTo(W * 0.49, H * 0.68); gctx.lineTo(W * 0.56, H);
      gctx.stroke();
      gctx.beginPath(); gctx.moveTo(W * 0.53, H * 0.42); gctx.lineTo(W * 0.69, H * 0.52); gctx.stroke();
      gctx.restore();
    }

    // Mouse-reactive trapped bubbles swirling away from cursor warmth!
    for (const b of bubbles) {
      const by = ((b.y - scrollY * b.speed * 0.9 - t * 0.000018) % 1 + 1) % 1;
      const baseBx = b.x * W + Math.sin(t * 0.0009 + b.drift) * 16;
      const baseBy = by * H;
      const dx = baseBx + b.ox - mx, dy = baseBy + b.oy - my;
      const d = Math.hypot(dx, dy);
      if (d < 130 && d > 1) { b.ox += (dx / d) * 2.2; b.oy += (dy / d) * 2.2; }
      b.ox *= 0.94; b.oy *= 0.94;
      gctx.beginPath(); gctx.arc(baseBx + b.ox, baseBy + b.oy, b.r, 0, Math.PI * 2);
      gctx.strokeStyle = `rgba(225,244,255,${b.a})`; gctx.lineWidth = 1; gctx.stroke();
    }

    // Thermal halo following cursor in the deep ice
    if (p > 0.12 && mx > 0 && my > 0) {
      const tg = gctx.createRadialGradient(mx, my, 4, mx, my, 140);
      tg.addColorStop(0, "rgba(240,196,130,0.14)");
      tg.addColorStop(1, "rgba(240,196,130,0)");
      gctx.fillStyle = tg; gctx.beginPath(); gctx.arc(mx, my, 140, 0, Math.PI * 2); gctx.fill();
    }

    // Warm cabin-lamp rising embers near Bedrock!
    if (p > 0.72) {
      const ea = clamp((p - 0.72) / 0.2, 0, 1);
      for (const em of embers) {
        const ey = ((em.y - t * em.vy * 0.35) % 1 + 1) % 1;
        const ex = em.x * W + Math.sin(t * 0.001 + em.p) * 28;
        gctx.fillStyle = `rgba(240, 196, 130, ${ea * (0.25 + 0.45 * Math.sin(t * 0.003 + em.p))})`;
        gctx.beginPath(); gctx.arc(ex, ey * H, em.r, 0, Math.PI * 2); gctx.fill();
      }
    }

    const fg = p < 0.09 ? "#0e2433" : "#eaf4fa";
    hud.style.setProperty("--hud-fg", fg);
    gauge.style.setProperty("--hud-fg", fg);
    $("#depth-fill").style.height = `${(p * 100).toFixed(1)}%`;
    $("#depth-val").textContent = `${Math.round(p * 3200)} m`;
    requestAnimationFrame(renderGlacier);
  }

  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  const layers = [...document.querySelectorAll("[data-layer]")];
  const obs = new IntersectionObserver((entries) => { entries.forEach((en) => { if (en.isIntersecting) $("#depth-layer").textContent = en.target.dataset.layer; }); }, { threshold: 0.4 });
  layers.forEach((l) => obs.observe(l));

  const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#essays").innerHTML = D.articles.map((a) => `<button type="button" class="bubble-card" data-art="${esc(a.id)}"><span>${fmtDate(a.date)} · ${a.read} min</span><b>${esc(a.title)}</b><small>Thaw essay →</small></button>`).join("");
  const scrim = $("#scrim"), ed = $("#essay-d"), rd = $("#rec-d");
  const closeAll = () => { scrim.hidden = true; ed.hidden = true; rd.hidden = true; document.body.style.overflow = ""; };
  $("#essays").addEventListener("click", (e) => {
    const b = e.target.closest("[data-art]"); if (!b) return;
    const a = D.articles.find((x) => x.id === b.dataset.art); if (!a) return;
    $("#ed-meta").textContent = `${a.platform} · ${fmtDate(a.date)} · ${a.read} min`;
    $("#ed-ext").href = a.url; $("#ed-title").textContent = a.title;
    $("#ed-prose").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    ed.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  });
  const openRec = () => { rd.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden"; };
  $("#rec-open").addEventListener("click", openRec); $("#rec-open-2").addEventListener("click", openRec);
  $("#ed-close").addEventListener("click", closeAll); $("#rd-close").addEventListener("click", closeAll);
  scrim.addEventListener("click", closeAll); addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
  $("#rd-body").innerHTML = D.experience.map((j) => `<div class="rj"><h3>${esc(j.role)} — ${esc(j.org)}</h3><div class="mono" style="font-size:0.66rem;color:#9dd4e8">${esc(j.period)} · ${esc(j.place)}</div><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`).join("");

  addEventListener("resize", resizeGlacier);
  resizeGlacier();
  requestAnimationFrame(renderGlacier);
})();
