(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Interactive Frost Pane (melt with cursor/touch!) ---------- */
  const frost = $("#frost");
  const fctx = frost.getContext("2d");
  const thawBtn = $("#thaw-btn");
  const frostHint = $("#frost-hint");
  let cleared = false;

  function paintFrost() {
    const r = frost.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    frost.width = r.width * dpr;
    frost.height = r.height * dpr;
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Translucent frosted condensation layer
    const g = fctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, "rgba(214, 233, 245, 0.72)");
    g.addColorStop(1, "rgba(182, 214, 232, 0.76)");
    fctx.globalCompositeOperation = "source-over";
    fctx.fillStyle = g;
    fctx.fillRect(0, 0, r.width, r.height);

    // Fine crystalline frost specks
    for (let i = 0; i < 420; i++) {
      fctx.fillStyle = `rgba(255, 255, 255, ${0.18 + Math.random() * 0.45})`;
      fctx.beginPath();
      fctx.arc(Math.random() * r.width, Math.random() * r.height, Math.random() * 2.2 + 0.5, 0, Math.PI * 2);
      fctx.fill();
    }

    // Soft etched center hole right around text so title teases through
    fctx.globalCompositeOperation = "destination-out";
    const hole = fctx.createRadialGradient(r.width / 2, r.height / 2, 10, r.width / 2, r.height / 2, Math.min(r.width, r.height) * 0.34);
    hole.addColorStop(0, "rgba(0,0,0,0.85)");
    hole.addColorStop(1, "rgba(0,0,0,0)");
    fctx.fillStyle = hole;
    fctx.fillRect(0, 0, r.width, r.height);
  }

  function meltAt(clientX, clientY) {
    if (cleared) return;
    const rect = frost.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    fctx.globalCompositeOperation = "destination-out";
    const rad = fctx.createRadialGradient(x, y, 8, x, y, 92);
    rad.addColorStop(0, "rgba(0,0,0,0.65)");
    rad.addColorStop(1, "rgba(0,0,0,0)");
    fctx.fillStyle = rad;
    fctx.beginPath();
    fctx.arc(x, y, 92, 0, Math.PI * 2);
    fctx.fill();
    frostHint.style.opacity = "0";
  }

  frost.addEventListener("pointermove", (e) => meltAt(e.clientX, e.clientY));
  frost.addEventListener("pointerdown", (e) => meltAt(e.clientX, e.clientY));
  thawBtn.addEventListener("click", () => {
    cleared = !cleared;
    frost.classList.toggle("is-cleared", cleared);
    thawBtn.textContent = cleared ? "Re-freeze frost" : "Melt all frost";
    frostHint.style.opacity = cleared ? "0" : "1";
    if (!cleared) paintFrost();
  });

  /* ---------- Glacial Strata & Trapped Bubbles Canvas ---------- */
  const gCanvas = $("#glacier");
  const gctx = gCanvas.getContext("2d");
  const hud = $("#hud");
  const gauge = $("#depth-gauge");
  let W = 0, H = 0, DPR = 1, p = 0;

  const bubbles = Array.from({ length: 85 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1 + Math.random() * 4.2,
    speed: 0.00015 + Math.random() * 0.0005,
    a: 0.08 + Math.random() * 0.25,
    drift: Math.random() * Math.PI * 2,
  }));

  const STOPS = [
    [200, 225, 238], // surface
    [96, 162, 192],  // pack ice
    [28, 86, 122],   // sapphire
    [12, 38, 64],    // deep core
    [6, 16, 28],     // bedrock
  ];
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function resizeGlacier() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    gCanvas.width = W * DPR; gCanvas.height = H * DPR;
    gctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    paintFrost();
  }

  function renderGlacier(t) {
    const max = document.documentElement.scrollHeight - innerHeight;
    p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;

    const scaled = p * (STOPS.length - 1);
    const i0 = Math.min(STOPS.length - 2, Math.floor(scaled));
    const lt = scaled - i0;
    const cTop = `rgb(${Math.round(lerp(STOPS[i0][0], STOPS[i0+1][0], lt))},${Math.round(lerp(STOPS[i0][1], STOPS[i0+1][1], lt))},${Math.round(lerp(STOPS[i0][2], STOPS[i0+1][2], lt))})`;
    const cBot = `rgb(${Math.max(4, Math.round(lerp(STOPS[i0][0], STOPS[i0+1][0], lt) - 24))},${Math.max(10, Math.round(lerp(STOPS[i0][1], STOPS[i0+1][1], lt) - 22))},${Math.max(20, Math.round(lerp(STOPS[i0][2], STOPS[i0+1][2], lt) - 18))})`;
    const grad = gctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, cTop);
    grad.addColorStop(1, cBot);
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, W, H);

    // Subtle horizontal ice strata lines drifting gently past as you drill down
    gctx.strokeStyle = "rgba(220, 240, 250, 0.08)";
    gctx.lineWidth = 1;
    const offset = (scrollY * 0.35) % 140;
    for (let y = -offset; y < H + 140; y += 140) {
      gctx.beginPath();
      gctx.moveTo(0, y);
      gctx.bezierCurveTo(W * 0.33, y + 18, W * 0.66, y - 16, W, y + 6);
      gctx.stroke();
    }

    // Trapped glacial air bubbles (rise softly)
    for (const b of bubbles) {
      const by = ((b.y - scrollY * b.speed * 0.85) % 1 + 1) % 1;
      const bx = b.x * W + Math.sin(t * 0.0008 + b.drift) * 14;
      gctx.beginPath();
      gctx.arc(bx, by * H, b.r, 0, Math.PI * 2);
      gctx.strokeStyle = `rgba(225, 244, 255, ${b.a})`;
      gctx.lineWidth = 1;
      gctx.stroke();
    }

    // Flip HUD contrast once below bright surface
    const fg = p < 0.09 ? "#0e2433" : "#eaf4fa";
    hud.style.setProperty("--hud-fg", fg);
    gauge.style.setProperty("--hud-fg", fg);
    $("#depth-fill").style.height = `${(p * 100).toFixed(1)}%`;
    $("#depth-val").textContent = `${Math.round(p * 3200)} m`;

    requestAnimationFrame(renderGlacier);
  }

  /* ---------- Depth label spy ---------- */
  const layers = [...document.querySelectorAll("[data-layer]")];
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) $("#depth-layer").textContent = en.target.dataset.layer;
      });
    },
    { threshold: 0.4 }
  );
  layers.forEach((l) => obs.observe(l));

  /* ---------- Essays & Record drawers ---------- */
  const fmtDate = (iso) =>
    new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#essays").innerHTML = D.articles
    .map(
      (a) => `
      <button type="button" class="bubble-card" data-art="${esc(a.id)}">
        <span>${fmtDate(a.date)} · ${a.read} min</span>
        <b>${esc(a.title)}</b>
        <small>Thaw essay →</small>
      </button>`
    )
    .join("");

  const scrim = $("#scrim"), ed = $("#essay-d"), rd = $("#rec-d");
  const closeAll = () => { scrim.hidden = true; ed.hidden = true; rd.hidden = true; document.body.style.overflow = ""; };
  $("#essays").addEventListener("click", (e) => {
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
  const openRec = () => { rd.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden"; };
  $("#rec-open").addEventListener("click", openRec);
  $("#rec-open-2").addEventListener("click", openRec);
  $("#ed-close").addEventListener("click", closeAll);
  $("#rd-close").addEventListener("click", closeAll);
  scrim.addEventListener("click", closeAll);
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

  $("#rd-body").innerHTML = D.experience
    .map(
      (j) => `<div class="rj"><h3>${esc(j.role)} — ${esc(j.org)}</h3><div class="mono" style="font-size:0.66rem;color:#9dd4e8">${esc(j.period)} · ${esc(j.place)}</div><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`
    )
    .join("");

  addEventListener("resize", resizeGlacier);
  resizeGlacier();
  requestAnimationFrame(renderGlacier);
})();
