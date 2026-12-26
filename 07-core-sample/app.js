(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- LIVING WINTER NIGHT & SNOWFALL CANVAS ---------- */
  const canvas = $("#winter");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  let windPreset = "steady";
  let wind = 0.6, windTarget = 0.6, pointerX = 0.5;
  let lastY = scrollY, scrollVel = 0;

  const PRESETS = {
    calm: { count: 95, speed: 0.55, windMul: 0.35 },
    steady: { count: 190, speed: 1.0, windMul: 1.0 },
    blizzard: { count: 320, speed: 2.35, windMul: 3.4 },
  };

  let flakes = [];
  const stars = Array.from({ length: 65 }, () => ({ x: Math.random(), y: Math.random() * 0.58, r: 0.6 + Math.random() * 1.4, p: Math.random() * 6.28 }));
  const smoke = [];

  function makeFlake(randomY) {
    const z = Math.random(); // 0 far bokeh -> 1 near crisp
    return {
      x: Math.random() * (W + 200) - 100,
      y: randomY ? Math.random() * H : -20,
      z,
      r: 0.8 + z * 3.1,
      vy: 0.35 + z * 1.55,
      sway: Math.random() * 6.28,
      swaySpd: 0.008 + Math.random() * 0.016,
      a: 0.22 + z * 0.65,
    };
  }

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    syncFlakeCount();
  }
  function syncFlakeCount() {
    const tgt = PRESETS[windPreset].count;
    while (flakes.length < tgt) flakes.push(makeFlake(true));
    flakes.length = tgt;
  }

  function drawRidge(yBase, amp, freq, shift, color, seed) {
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 24; x += 24) {
      const n = Math.sin(x * freq + seed) * amp + Math.sin(x * freq * 2.1 + seed * 1.7) * (amp * 0.38);
      ctx.lineTo(x, yBase + n + shift);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawPines(yBase, count, scale, color, shiftX, shiftY) {
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const x = ((i / count) * (W + 240) - 120 + shiftX) % (W + 240) - 120;
      const h = (38 + (i * 19 % 34)) * scale;
      const w = h * 0.42;
      const y = yBase + shiftY + Math.sin(i * 1.7) * 14;
      ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - w, y); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y - h * 0.72); ctx.lineTo(x - w * 1.25, y + 6); ctx.lineTo(x + w * 1.25, y + 6); ctx.closePath(); ctx.fill();
    }
  }

  let frameN = 0;
  function render(t) {
    frameN++;
    const maxS = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const p = Math.max(0, Math.min(1, scrollY / maxS));
    const dy = scrollY - lastY; lastY = scrollY;
    scrollVel += (Math.max(-35, Math.min(35, dy)) - scrollVel) * 0.14;

    const cfg = PRESETS[windPreset];
    windTarget = ((pointerX - 0.5) * 2.8) * cfg.windMul + (windPreset === "blizzard" ? 2.2 : 0.25);
    wind += (windTarget - wind) * 0.03;

    // 1. Deep moonlit winter twilight sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#050a14");
    sky.addColorStop(0.55, "#0b1a2d");
    sky.addColorStop(1, "#18304a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // 2. Twinkling stars
    for (const s of stars) {
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.0014 + s.p));
      ctx.fillStyle = `rgba(225, 240, 255, ${a})`;
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H - p * 40, s.r, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Soft haloed winter moon
    const moonX = W * 0.78 - p * 80 + (pointerX - 0.5) * -18;
    const moonY = H * 0.2 - p * 30;
    const mg = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 210);
    mg.addColorStop(0, "rgba(218, 238, 252, 0.34)");
    mg.addColorStop(1, "rgba(218, 238, 252, 0)");
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(moonX, moonY, 210, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#eaf4fb"; ctx.beginPath(); ctx.arc(moonX, moonY, 34, 0, Math.PI * 2); ctx.fill();

    // 4. Layered parallax alpine ridges
    const px = (pointerX - 0.5) * -28;
    drawRidge(H * 0.62, 58, 0.0038, -p * 30, "#102134", 1.2);
    drawRidge(H * 0.71, 44, 0.0052, -p * 18, "#0c1826", 3.8);
    drawPines(H * 0.78, 22, 0.85, "#08111c", px * 0.4, -p * 10);
    drawRidge(H * 0.82, 26, 0.0044, 0, "#0d1a28", 5.5);

    // 5. Glowing warm alpine cabin (brightens as you reach the contact footer!)
    const cabX = W * 0.72 + px * 0.8;
    const cabY = H * 0.82;
    const warmth = 0.6 + p * 0.4 + 0.08 * Math.sin(t * 0.005);
    // warm lamp halo reflected on snow
    const lg = ctx.createRadialGradient(cabX, cabY - 6, 4, cabX, cabY - 6, 175 * warmth);
    lg.addColorStop(0, `rgba(240, 190, 116, ${0.42 * warmth})`);
    lg.addColorStop(1, "rgba(240, 190, 116, 0)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(cabX, cabY - 6, 175 * warmth, 0, Math.PI * 2); ctx.fill();

    // cabin body + snow-dusted roof + chimney
    ctx.fillStyle = "#12161e";
    ctx.fillRect(cabX - 30, cabY - 26, 60, 34);
    ctx.fillRect(cabX + 12, cabY - 52, 8, 18); // chimney
    ctx.beginPath(); ctx.moveTo(cabX - 38, cabY - 24); ctx.lineTo(cabX, cabY - 52); ctx.lineTo(cabX + 38, cabY - 24); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d8e9f5"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cabX - 37, cabY - 25); ctx.lineTo(cabX, cabY - 51); ctx.lineTo(cabX + 37, cabY - 25); ctx.stroke();
    // glowing warm windows
    ctx.fillStyle = `rgba(248, 206, 128, ${Math.min(1, warmth)})`;
    ctx.fillRect(cabX - 18, cabY - 16, 13, 12);
    ctx.fillRect(cabX + 5, cabY - 16, 13, 12);

    // live chimney smoke drifting in the wind
    if (frameN % 7 === 0) smoke.push({ x: cabX + 16, y: cabY - 54, r: 4, a: 0.28, vy: -0.7 - Math.random() * 0.4 });
    for (let i = smoke.length - 1; i >= 0; i--) {
      const sm = smoke[i];
      sm.x += wind * 0.65 + 0.25; sm.y += sm.vy; sm.r += 0.22; sm.a -= 0.004;
      if (sm.a <= 0) { smoke.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(205, 224, 240, ${sm.a})`;
      ctx.beginPath(); ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2); ctx.fill();
    }

    // Foreground snowy slope drift
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.87);
    ctx.bezierCurveTo(W * 0.3, H * 0.82, W * 0.62, H * 0.9, W, H * 0.84);
    ctx.lineTo(W, H);
    ctx.closePath();
    const driftG = ctx.createLinearGradient(0, H * 0.82, 0, H);
    driftG.addColorStop(0, "#1c3246");
    driftG.addColorStop(1, "#0d1a26");
    ctx.fillStyle = driftG; ctx.fill();

    // 6. 3-Depth wind-blown snowfall responding to cursor wind + scroll speed!
    for (const f of flakes) {
      f.sway += f.swaySpd;
      f.y += f.vy * cfg.speed - scrollVel * 0.12 * f.z;
      f.x += Math.sin(f.sway) * 0.45 + wind * (0.6 + f.z * 1.15);
      if (f.y > H + 20) Object.assign(f, makeFlake(false));
      if (f.y < -30) { f.y = H + 12; }
      if (f.x > W + 110) f.x = -90;
      if (f.x < -110) f.x = W + 90;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(236, 246, 255, ${f.a})`;
      ctx.fill();
    }

    requestAnimationFrame(render);
  }

  /* Controls */
  document.querySelectorAll("[data-wind]").forEach((btn) =>
    btn.addEventListener("click", () => {
      windPreset = btn.dataset.wind;
      document.querySelectorAll("[data-wind]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      syncFlakeCount();
    })
  );
  addEventListener("pointermove", (e) => { pointerX = e.clientX / Math.max(1, innerWidth); }, { passive: true });
  addEventListener("resize", resize);

  /* Essays & Drawers */
  const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#essays").innerHTML = D.articles
    .map((a) => `<button type="button" class="e-card" data-art="${esc(a.id)}"><span>${fmtDate(a.date)} · ${a.read} min</span><b>${esc(a.title)}</b><small>Read essay →</small></button>`)
    .join("");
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
  $("#rd-body").innerHTML = D.experience.map((j) => `<div class="rj"><h3>${esc(j.role)} — ${esc(j.org)}</h3><div class="mono" style="font-size:0.66rem;color:#a9d5ea">${esc(j.period)} · ${esc(j.place)}</div><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`).join("");

  resize();
  requestAnimationFrame(render);
})();
