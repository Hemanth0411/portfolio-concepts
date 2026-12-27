(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- 1,221 REAL COMMIT DOTS + 1 RED `.gitignore` CHARACTER ---------- */
  const N = 1221, TAU = Math.PI * 2;
  const cv = $("#stage"), ctx = cv.getContext("2d");
  const bubble = $("#bubble");
  const beats = [...document.querySelectorAll(".beat")];

  const f = () => new Float32Array(N);
  const x = f(), y = f(), vx = f(), vy = f(), tx = f(), ty = f(), r = f(), tr = f(), k = f();
  const col = new Uint8Array(N), calmMask = new Uint8Array(N);
  const PAL = ["#204ce5", "#17191c", "#d97a29", "#0f7a5a", "#c23b26"];
  for (let i = 0; i < N; i++) k[i] = 0.025 + Math.random() * 0.035;

  // The ONE famous commit that wasn't Hemanth's (.gitignore + README)
  const lone = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, r: 44, tr: 44, blink: 0 };
  const pokes = ["Hey. I'm .gitignore.", "Yes, 1 of 1,222.", "Stop poking me!", "He did the other 1,221.", "README counts too!"];
  let pokeIdx = 0;

  let W = 0, H = 0, DPR = 1, R = { x: 0, y: 0, w: 400, h: 400 }, phone = false;
  let scene = "one", rulerActual = false, burstCoalesced = 0, T = 0;
  let mx = -999, my = -999, rulerAnim = 10;

  function sample(drawFn, n = N) {
    const oc = document.createElement("canvas");
    oc.width = Math.max(1, Math.round(R.w));
    oc.height = Math.max(1, Math.round(R.h));
    const q = oc.getContext("2d", { willReadFrequently: true });
    q.fillStyle = q.strokeStyle = "#000";
    drawFn(q, oc.width, oc.height);
    const data = q.getImageData(0, 0, oc.width, oc.height).data;
    let area = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 127) area++;
    let s = Math.max(4, Math.sqrt(area / n) * 1.08), pts = [];
    for (let tries = 0; tries < 90; tries++) {
      pts = [];
      for (let yy = s / 2, row = 0; yy < oc.height; yy += s, row++) {
        for (let xx = s / 2 + (row % 2) * s * 0.5; xx < oc.width; xx += s) {
          if (data[((yy | 0) * oc.width + (xx | 0)) * 4 + 3] > 127) pts.push([xx + R.x, yy + R.y]);
        }
      }
      if (pts.length >= n) break;
      s *= 0.97;
    }
    const out = [];
    for (let i = 0; i < n; i++) out.push(pts[Math.min(Math.max(0, pts.length - 1), i)] || [R.x + R.w / 2, R.y + R.h / 2]);
    return { pts: out, s };
  }

  function applySample(res, colorFn = () => 0, radScale = 0.42) {
    for (let i = 0; i < N; i++) {
      tx[i] = res.pts[i][0]; ty[i] = res.pts[i][1];
      tr[i] = Math.max(1.9, Math.min(8, res.s * radScale));
      col[i] = colorFn(i, res.pts[i]);
    }
  }

  function buildScene(id) {
    calmMask.fill(0);
    if (id === "one") {
      // Hide 1,221 below the fold; spotlight ONLY the 1 red .gitignore character!
      for (let i = 0; i < N; i++) { tx[i] = R.x + Math.random() * R.w; ty[i] = H + 80 + Math.random() * 240; tr[i] = 2.5; col[i] = 0; }
      lone.tx = R.x + R.w * 0.5; lone.ty = R.y + R.h * 0.52; lone.tr = phone ? 34 : 56;
    } else if (id === "heap") {
      const res = sample((q, w, h) => {
        q.beginPath(); q.moveTo(0, h);
        for (let u = 0; u <= 1.01; u += 0.02) q.lineTo(u * w, (0.94 - 0.72 * Math.exp(-Math.pow((u - 0.5) / 0.25, 2)) - 0.03 * Math.sin(u * 18)) * h);
        q.lineTo(w, h); q.fill();
      });
      applySample(res, (i) => (i % 7 === 0 ? 1 : i % 11 === 0 ? 2 : 0), 0.43);
      lone.tx = R.x + R.w * 0.5; lone.ty = R.y + R.h * 0.14; lone.tr = phone ? 16 : 22;
    } else if (id === "skew") {
      // Literal skewed histogram: tiny blue bars + ONE monster orange pillar shooting up!
      const res = sample((q, w, h) => {
        const bars = [0.14, 0.18, 0.12, 0.9, 0.16, 0.11, 0.15];
        bars.forEach((bh, idx) => { const bw = w / 7.8; q.fillRect(idx * (w / 7), h * (1 - bh), bw, h * bh); });
      });
      applySample(res, (_, pt) => (Math.abs((pt[0] - R.x) / R.w - 0.5) < 0.09 ? 2 : 0), 0.41);
      lone.tx = R.x + R.w * 0.5; lone.ty = R.y + R.h * 0.06; lone.tr = 18;
    } else if (id === "burst") {
      burstCoalesced = 0;
      $("#burst-status").textContent = "1,221 tiny writes (503!)";
      for (let i = 0; i < N; i++) {
        tx[i] = R.x + Math.random() * R.w;
        ty[i] = R.y + Math.random() * R.h * 0.85;
        tr[i] = 2.6; col[i] = i % 3 === 0 ? 4 : 2;
      }
      lone.tx = R.x + R.w * 0.88; lone.ty = R.y + R.h * 0.12; lone.tr = 18;
    } else if (id === "ruler") {
      rulerActual = false;
      $("#ruler-stat").textContent = "Assumed: 10×";
      // Dots line up as a clean measuring bar; live cartoon ruler drawn on canvas!
      const res = sample((q, w, h) => { q.fillRect(w * 0.06, h * 0.62, w * 0.88, h * 0.22); });
      applySample(res, () => 0, 0.36);
      lone.tx = R.x + R.w * 0.12; lone.ty = R.y + R.h * 0.26; lone.tr = 20;
    } else if (id === "dpu") {
      const res = sample((q, w, h) => {
        q.fillRect(w * 0.06, h * 0.28, w * 0.88, h * 0.16);
        q.fillRect(w * 0.06, h * 0.58, w * 0.34, h * 0.16);
      });
      applySample(res, (_, pt) => (pt[1] < R.y + R.h * 0.5 ? 2 : 3), 0.41);
      lone.tx = R.x + R.w * 0.88; lone.ty = R.y + R.h * 0.66; lone.tr = 20;
    } else if (id === "voice") {
      const res = sample((q, w, h) => {
        // 4 regions sharing 1 spine!
        q.fillRect(w * 0.06, h * 0.45, w * 0.88, h * 0.09);
        [0.14, 0.38, 0.62, 0.86].forEach((u) => { q.beginPath(); q.arc(w * u, h * 0.49, Math.min(w, h) * 0.1, 0, TAU); q.fill(); });
      });
      applySample(res, (_, pt) => (Math.abs((pt[1] - R.y) / R.h - 0.5) < 0.06 ? 0 : 3), 0.42);
      lone.tx = R.x + R.w * 0.5; lone.ty = R.y + R.h * 0.18; lone.tr = 18;
    } else if (id === "fish") {
      // Literally draws a SALTED FISH (xiányú!) lying peacefully flat!
      const res = sample((q, w, h) => {
        q.beginPath(); q.ellipse(w * 0.46, h * 0.54, w * 0.34, h * 0.17, 0, 0, TAU); q.fill();
        q.beginPath(); q.moveTo(w * 0.74, h * 0.54); q.lineTo(w * 0.94, h * 0.34); q.lineTo(w * 0.94, h * 0.74); q.closePath(); q.fill();
      });
      applySample(res, (i) => (i % 5 === 0 ? 1 : 0), 0.42);
      lone.tx = R.x + R.w * 0.25; lone.ty = R.y + R.h * 0.47; lone.tr = 18;
    } else if (id === "crowd") {
      // 200+ seats curving around a lit hackathon stage
      const pts = [];
      let placed = 0;
      for (let row = 0; row < 9 && placed < 210; row++) {
        const cnt = 15 + row * 2, rad = Math.min(R.w, R.h) * (0.2 + row * 0.036);
        for (let j = 0; j < cnt && placed < 210; j++, placed++) {
          const a = Math.PI * (0.08 + 0.84 * (j + 0.5) / cnt);
          pts.push([R.x + R.w / 2 - Math.cos(a) * rad, R.y + R.h * 0.16 + Math.sin(a) * rad * 0.95]);
        }
      }
      for (let i = 0; i < N; i++) {
        if (i < 210) { tx[i] = pts[i][0]; ty[i] = pts[i][1]; tr[i] = 4.8; col[i] = i % 3 === 0 ? 2 : 0; }
        else { tx[i] = R.x + ((i - 210) / (N - 210)) * R.w; ty[i] = R.y + R.h * 0.95; tr[i] = 2.2; col[i] = 1; }
      }
      lone.tx = R.x + R.w * 0.5; lone.ty = R.y + R.h * 0.14; lone.tr = 18;
    } else if (id === "bye") {
      const res = sample((q, w, h) => {
        q.textAlign = "center"; q.textBaseline = "middle";
        q.font = `700 ${Math.min(h * 0.72, w * 0.44)}px "Familjen Grotesk", sans-serif`;
        q.fillText("bye.", w / 2, h * 0.52);
      });
      applySample(res, (i) => (i % 10 === 0 ? 4 : 1), 0.43);
      lone.tx = R.x + R.w * 0.84; lone.ty = R.y + R.h * 0.72; lone.tr = 24;
    }
  }

  function resize() {
    phone = innerWidth <= 820;
    W = innerWidth; H = innerHeight;
    DPR = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    R = phone ? { x: 20, y: 70, w: W - 40, h: H * 0.48 } : { x: W * 0.47, y: H * 0.14, w: W * 0.48, h: H * 0.74 };
    buildScene(scene);
  }

  function coalesceAt(px, py, rad) {
    let added = 0;
    for (let i = 0; i < N; i++) {
      if (calmMask[i]) continue;
      if (Math.hypot(x[i] - px, y[i] - py) < rad) {
        calmMask[i] = 1; added++;
        // Snap into 18 calm green wide bars!
        const bar = i % 18;
        tx[i] = R.x + (bar / 17) * R.w;
        ty[i] = R.y + R.h * 0.84 - (Math.floor(i / 18) % 6) * 14;
        col[i] = 3; tr[i] = 4.2;
      }
    }
    if (added) {
      burstCoalesced += added;
      const pct = Math.min(100, Math.round((burstCoalesced / N) * 100));
      $("#burst-status").textContent = pct >= 95 ? "Calm! 0 throttles." : `${pct}% coalesced → green`;
    }
  }

  function step() {
    T += 1 / 60;
    const shy = phone ? 30 : 58;
    for (let i = 0; i < N; i++) {
      let ax = (tx[i] - x[i]) * k[i];
      let ay = (ty[i] - y[i]) * k[i];
      if (scene === "burst" && !calmMask[i]) {
        ax += Math.sin(T * 10 + i) * 0.55;
        ay += Math.cos(T * 9 + i * 0.7) * 0.55;
      } else if (scene !== "burst") {
        const dx = x[i] - mx, dy = y[i] - my, d2 = dx * dx + dy * dy;
        if (d2 < shy * shy && d2 > 1) {
          const d = Math.sqrt(d2), push = (1 - d / shy) * 2.1;
          ax += (dx / d) * push; ay += (dy / d) * push;
        }
      }
      vx[i] = (vx[i] + ax) * 0.82; vy[i] = (vy[i] + ay) * 0.82;
      x[i] += vx[i]; y[i] += vy[i]; r[i] += (tr[i] - r[i]) * 0.1;
    }
    const bob = Math.sin(T * 2.4) * 3;
    lone.vx = (lone.vx + (lone.tx - lone.x) * 0.05) * 0.82;
    lone.vy = (lone.vy + (lone.ty + bob - lone.y) * 0.05) * 0.82;
    lone.x += lone.vx; lone.y += lone.vy; lone.r += (lone.tr - lone.r) * 0.1;

    // Animated ruler snap for 10x -> 1.0x!
    const targetRuler = rulerActual ? 1.0 : 10.0;
    rulerAnim += (targetRuler - rulerAnim) * 0.1;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#f4f0e7";
    ctx.fillRect(0, 0, W, H);

    // Extra hand-drawn props per scene!
    if (scene === "ruler") {
      const rw = Math.max(40, (rulerAnim / 10) * R.w * 0.88);
      ctx.fillStyle = rulerActual ? "#0f7a5a" : "#c23b26";
      ctx.fillRect(R.x + R.w * 0.06, R.y + R.h * 0.34, rw, 36);
      ctx.strokeStyle = "#17191c"; ctx.lineWidth = 2;
      ctx.strokeRect(R.x + R.w * 0.06, R.y + R.h * 0.34, rw, 36);
      ctx.fillStyle = "#fff"; ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText(rulerActual ? "1.0×" : `${rulerAnim.toFixed(1)}×`, R.x + R.w * 0.06 + 10, R.y + R.h * 0.34 + 23);
    } else if (scene === "fish") {
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.fillStyle = "#525760";
      const zOff = (T * 14) % 28;
      ctx.fillText("z", R.x + R.w * 0.16, R.y + R.h * 0.28 - zOff);
      ctx.fillText("Z", R.x + R.w * 0.2, R.y + R.h * 0.22 - zOff * 1.1);
    } else if (scene === "voice") {
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillStyle = "#17191c";
      ["US", "IN", "APAC", "EMEA"].forEach((lbl, i) => ctx.fillText(lbl, R.x + R.w * [0.14, 0.38, 0.62, 0.86][i] - 12, R.y + R.h * 0.66));
    } else if (scene === "dpu") {
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = "#17191c";
      ctx.fillText("120 DPU · slow & 2.4× costlier", R.x + R.w * 0.06, R.y + R.h * 0.24);
      ctx.fillText("800 DPU · 13× faster", R.x + R.w * 0.06, R.y + R.h * 0.54);
    } else if (scene === "burst" && burstCoalesced < N * 0.6) {
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillStyle = "#c23b26";
      ctx.fillText("503 SLOWDOWN — wipe with cursor", R.x + 8, R.y + 20);
    }

    // Draw all 1,221 commit dots
    for (let i = 0; i < N; i++) {
      if (y[i] > H + 30) continue;
      ctx.fillStyle = PAL[col[i]];
      ctx.beginPath();
      ctx.arc(x[i], y[i], r[i], 0, TAU);
      ctx.fill();
    }

    // Draw the ONE playful blinking red `.gitignore` commit character!
    const a = lone.r;
    ctx.save(); ctx.translate(lone.x, lone.y);
    ctx.fillStyle = "#c23b26";
    ctx.beginPath(); ctx.arc(0, 0, a, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#17191c"; ctx.lineWidth = Math.max(1.5, a * 0.07); ctx.stroke();
    const blink = (T % 3.9) < 0.14;
    const lx = mx > 0 ? Math.max(-1, Math.min(1, (mx - lone.x) / 140)) : 0;
    const ly = my > 0 ? Math.max(-1, Math.min(1, (my - lone.y) / 140)) : 0;
    for (const e of [-1, 1]) {
      const ex = e * a * 0.34, ey = -a * 0.12;
      if (blink) {
        ctx.strokeStyle = "#fff"; ctx.lineWidth = Math.max(2, a * 0.1);
        ctx.beginPath(); ctx.moveTo(ex - a * 0.18, ey); ctx.lineTo(ex + a * 0.18, ey); ctx.stroke();
      } else {
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, ey, a * 0.25, 0, TAU); ctx.fill();
        ctx.fillStyle = "#17191c"; ctx.beginPath(); ctx.arc(ex + lx * a * 0.09, ey + ly * a * 0.09, a * 0.12, 0, TAU); ctx.fill();
      }
    }
    if (scene === "one") {
      ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.fillStyle = "#17191c";
      ctx.textAlign = "center"; ctx.fillText(".gitignore", 0, a + 18);
    }
    ctx.restore();

    // Anchor speech bubble right next to character
    const bw = bubble.offsetWidth || 160;
    const bx = Math.min(W - bw - 12, Math.max(12, lone.x + a * 0.6));
    const by = Math.max(58, lone.y - a - 46);
    bubble.style.transform = `translate(${bx.toFixed(0)}px, ${by.toFixed(0)}px)`;
  }

  let sayT = 0;
  function say(txt) {
    bubble.textContent = txt;
    bubble.classList.add("on");
    clearTimeout(sayT);
    sayT = setTimeout(() => bubble.classList.remove("on"), 5200);
  }

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      if (en.target.dataset.scene === scene) return;
      scene = en.target.dataset.scene;
      buildScene(scene);
      say(en.target.dataset.say);
    });
  }, { threshold: 0.48 });
  beats.forEach((b) => spy.observe(b));

  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    if (scene === "burst") coalesceAt(mx, my, 65);
  }, { passive: true });
  addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    if (Math.hypot(e.clientX - lone.x, e.clientY - lone.y) < lone.r + 14) {
      lone.vy -= 14;
      say(pokes[pokeIdx++ % pokes.length]);
    }
  });
  $("#calm-btn").addEventListener("click", () => {
    for (let i = 0; i < N; i++) {
      calmMask[i] = 1;
      const bar = i % 18;
      tx[i] = R.x + (bar / 17) * R.w;
      ty[i] = R.y + R.h * 0.84 - (Math.floor(i / 18) % 6) * 14;
      col[i] = 3; tr[i] = 4.2;
    }
    burstCoalesced = N;
    $("#burst-status").textContent = "Calm! 0 throttles.";
  });
  $("#snap-btn").addEventListener("click", () => {
    rulerActual = !rulerActual;
    $("#ruler-stat").textContent = rulerActual ? "Measured: 1.0× (0.25× shrink)" : "Assumed: 10×";
    $("#snap-btn").textContent = rulerActual ? "Reset to 10× myth" : "Actually measure it →";
    say(rulerActual ? "Knew it wasn't 10×." : "Back to guessing.");
  });

  /* Essays & Record drawers */
  $("#essay-links").innerHTML = D.articles.map((a) => `<button type="button" data-art="${esc(a.id)}">${esc(a.title)} →</button>`).join("");
  const scrim = $("#scrim"), ed = $("#essay-d"), rd = $("#rec-d");
  const closeAll = () => { scrim.hidden = true; ed.hidden = true; rd.hidden = true; document.body.style.overflow = ""; };
  $("#essay-links").addEventListener("click", (e) => {
    const b = e.target.closest("[data-art]"); if (!b) return;
    const a = D.articles.find((x) => x.id === b.dataset.art); if (!a) return;
    $("#ed-meta").textContent = `${a.platform} · ${a.date} · ${a.read} min`;
    $("#ed-ext").href = a.url; $("#ed-title").textContent = a.title;
    $("#ed-prose").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    ed.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  });
  const openRec = () => { rd.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden"; };
  $("#rec-open").addEventListener("click", openRec); $("#rec-open-2").addEventListener("click", openRec);
  $("#ed-close").addEventListener("click", closeAll); $("#rd-close").addEventListener("click", closeAll);
  scrim.addEventListener("click", closeAll); addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
  $("#rd-body").innerHTML = D.experience.map((j) => `<div class="rj"><h3>${esc(j.role)} — ${esc(j.org)}</h3><div class="mono" style="font-size:0.66rem;color:#c23b26">${esc(j.period)} · ${esc(j.place)}</div><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`).join("");

  addEventListener("resize", resize);
  resize();
  for (let i = 0; i < N; i++) { x[i] = R.x + Math.random() * R.w; y[i] = H + 90 + Math.random() * 200; r[i] = 2.5; }
  lone.x = lone.tx; lone.y = lone.ty;
  say("Hi. I touched .gitignore.");
  (function loop() { step(); draw(); requestAnimationFrame(loop); })();
})();
