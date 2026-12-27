(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Crossfading real winter plates from repo/site ---------- */
  const plates = [...document.querySelectorAll(".plate")];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const idx = Number(en.target.dataset.bg);
      plates.forEach((p, i) => p.classList.toggle("is-on", i === idx));
    });
  }, { threshold: 0.45 });
  document.querySelectorAll("[data-bg]").forEach((s) => spy.observe(s));

  /* ---------- Interactive 3-Depth Wind-Steered Snowfall ---------- */
  const cv = $("#snow"), ctx = cv.getContext("2d");
  const MODES = { calm: { n: 90, spd: 0.55, w: 0.35 }, snow: { n: 190, spd: 1.05, w: 1.1 }, storm: { n: 340, spd: 2.5, w: 3.8 } };
  let mode = "snow", W = 0, H = 0, DPR = 1, ptr = 0.5, wind = 0.4, lastY = scrollY, vel = 0, flakes = [];

  const mk = (any) => {
    const z = Math.random();
    return { x: Math.random() * (W + 200) - 100, y: any ? Math.random() * H : -20, z, r: 0.8 + z * 3.0, vy: 0.35 + z * 1.4, sw: Math.random() * 6.28, ss: 0.008 + Math.random() * 0.015, a: 0.22 + z * 0.65 };
  };
  const sync = () => { const t = MODES[mode].n; while (flakes.length < t) flakes.push(mk(true)); flakes.length = t; };
  const resize = () => {
    DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); sync();
  };
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const dy = scrollY - lastY; lastY = scrollY;
    vel += (Math.max(-30, Math.min(30, dy)) - vel) * 0.14;
    const cfg = MODES[mode];
    const targetWind = (ptr - 0.5) * 3.0 * cfg.w + (mode === "storm" ? 2.4 : 0.2);
    wind += (targetWind - wind) * 0.035;
    for (const f of flakes) {
      f.sw += f.ss;
      f.y += f.vy * cfg.spd - vel * 0.12 * f.z;
      f.x += Math.sin(f.sw) * 0.45 + wind * (0.6 + f.z * 1.2);
      if (f.y > H + 20) Object.assign(f, mk(false));
      if (f.y < -30) f.y = H + 12;
      if (f.x > W + 110) f.x = -90;
      if (f.x < -110) f.x = W + 90;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(238,246,255,${f.a})`; ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  document.querySelectorAll("[data-wind]").forEach((b) =>
    b.addEventListener("click", () => {
      mode = b.dataset.wind;
      document.querySelectorAll("[data-wind]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      sync();
    })
  );
  addEventListener("pointermove", (e) => { ptr = e.clientX / Math.max(1, innerWidth); }, { passive: true });
  addEventListener("resize", resize);
  resize(); requestAnimationFrame(draw);

  /* ---------- Subtle pointer parallax on active backdrop photo ---------- */
  addEventListener("pointermove", (e) => {
    const ox = ((e.clientX / innerWidth) - 0.5) * -14;
    const oy = ((e.clientY / innerHeight) - 0.5) * -10;
    plates.forEach((p) => { if (p.classList.contains("is-on")) p.style.transform = `scale(1.03) translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px)`; });
  }, { passive: true });

  /* ---------- Essays & Record drawers ---------- */
  $("#essays").innerHTML = D.articles.map((a) => `<button type="button" class="e-btn" data-art="${esc(a.id)}"><span>${esc(a.date)} · ${a.read} min</span><b>${esc(a.title)}</b></button>`).join("");
  const scrim = $("#scrim"), ed = $("#essay-d"), rd = $("#rec-d");
  const closeAll = () => { scrim.hidden = true; ed.hidden = true; rd.hidden = true; document.body.style.overflow = ""; };
  $("#essays").addEventListener("click", (e) => {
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
  $("#rd-body").innerHTML = D.experience.map((j) => `<div class="rj"><h3>${esc(j.role)} — ${esc(j.org)}</h3><div class="mono" style="font-size:0.66rem;color:#a9d0e2">${esc(j.period)} · ${esc(j.place)}</div><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`).join("");
})();
