(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Full-viewport living block canvas ---------- */
  const canvas = $("#field");
  const ctx = canvas.getContext("2d");
  const hoverPill = $("#hover-pill");

  let W = 0, H = 0, DPR = 1;
  let scene = "scatter";
  let burstMode = "chaos";
  let policyOpen = false;
  let raceStart = performance.now();
  let mouse = { x: -999, y: -999, active: false };

  // 1,221 real-proportion blocks matching verified public footprint!
  const GROUPS = [
    { name: "Pharma platform backend (1,221 commits)", color: "#204ce5", count: 610 },
    { name: "Scale benchmark · 860 GB / 7.2B rows", color: "#e25b2d", count: 240 },
    { name: "Voice AI · 4 web regions + US screener", color: "#0f7a5a", count: 201 },
    { name: "Access automation · Cost dashboard (140/141)", color: "#13231d", count: 170 },
  ];

  const tiles = [];
  GROUPS.forEach((g) => {
    for (let i = 0; i < g.count; i++) {
      tiles.push({
        group: g.name,
        baseColor: g.color,
        color: g.color,
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        tx: 0, ty: 0,
        size: 3.5 + Math.random() * 2.5,
        tsize: 4.5,
        ang: 0, tang: 0,
        seed: Math.random() * Math.PI * 2,
        vx: 0, vy: 0,
        sx: Math.random(),
        sy: Math.random(),
      });
    }
  });

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    computeTargets(performance.now());
  }

  function computeTargets(t) {
    const N = tiles.length;
    const isWide = W > 900;
    const cxLeft = isWide ? W * 0.28 : W * 0.5;
    const cxRight = isWide ? W * 0.72 : W * 0.5;
    const cy = H * 0.5;

    if (scene === "scatter") {
      tiles.forEach((p) => {
        p.tx = p.sx * (W - 40) + 20 + Math.sin(t * 0.0007 + p.seed) * 18;
        p.ty = p.sy * (H - 40) + 20 + Math.cos(t * 0.0006 + p.seed) * 18;
        p.tsize = 3.2 + (Math.sin(p.seed) + 1) * 1.4;
        p.tang = Math.sin(t * 0.0005 + p.seed) * 0.25;
        p.color = p.baseColor;
      });
    } else if (scene === "skew") {
      const cols = 32;
      const cell = Math.min(11, (W * 0.44) / cols);
      const ox = cxLeft - (cols * cell) / 2;
      const oy = cy - 120;
      tiles.forEach((p, i) => {
        const isHot = i < 360;
        if (isHot) {
          const stackX = ox + cols * cell * 0.52 + ((i % 7) - 3) * (cell * 0.85);
          p.tx = stackX;
          p.ty = cy + 165 - Math.floor(i / 7) * (cell * 0.6);
          p.color = "#e25b2d";
          p.tsize = cell * 0.72;
        } else {
          const k = i - 360;
          p.tx = ox + (k % cols) * cell;
          p.ty = oy + Math.floor(k / cols) * cell * 0.92;
          p.color = "#204ce5";
          p.tsize = cell * 0.52;
        }
        p.tang = 0;
      });
    } else if (scene === "burst") {
      tiles.forEach((p, i) => {
        if (burstMode === "chaos") {
          const wave = Math.sin(t * 0.006 + i * 0.4);
          p.tx = cxRight - Math.min(260, W * 0.25) + (i / N) * Math.min(520, W * 0.5);
          p.ty = cy - 110 + (wave > 0.2 ? -Math.abs(wave) * 95 : Math.abs(Math.sin(t * 0.003 + p.seed)) * 180);
          p.tsize = 3.2;
          p.color = p.ty < cy - 135 ? "#e25b2d" : "#13231d";
          p.tang = wave * 0.8;
        } else {
          const row = i % 22;
          const col = Math.floor(i / 22);
          const span = Math.min(480, W * 0.45);
          p.tx = cxRight - span / 2 + (col / 55) * span;
          p.ty = cy + 110 - row * 8;
          p.tsize = 5.4;
          p.color = "#0f7a5a";
          p.tang = 0;
        }
      });
    } else if (scene === "regions") {
      const labels = 4;
      const baseW = Math.min(420, W * 0.44);
      const startX = cxLeft - baseW / 2;
      tiles.forEach((p, i) => {
        if (i < 160) {
          p.tx = cxLeft + ((i % 4) - 1.5) * 6;
          p.ty = cy - 150 + Math.floor(i / 4) * 7.5;
          p.color = "#204ce5";
          p.tsize = 4.6;
        } else {
          const k = i - 160;
          const col = k % labels;
          const idx = Math.floor(k / labels);
          p.tx = startX + col * (baseW / 3) + ((idx % 5) - 2) * 7;
          p.ty = cy - 120 + (Math.floor(idx / 5) % 24) * 10 + Math.sin(t * 0.002 + col) * 4;
          p.color = "#0f7a5a";
          p.tsize = 4.2;
        }
        p.tang = 0;
      });
    } else if (scene === "race") {
      const elapsed = ((t - raceStart) % 7000) / 1000;
      const p800 = Math.min(1, elapsed / 0.55);
      const p120 = Math.min(1, elapsed / 7.0);
      const x0 = isWide ? W * 0.48 : W * 0.1;
      const len = isWide ? W * 0.42 : W * 0.8;
      tiles.forEach((p, i) => {
        const fastLane = i < N / 2;
        const k = fastLane ? i : i - N / 2;
        const prog = fastLane ? p800 : p120;
        p.tx = x0 + prog * len - (k % 80) * 2.2;
        p.ty = (fastLane ? cy - 70 : cy + 70) + (Math.floor(k / 80) - 3.5) * 7;
        p.tsize = 3.8;
        p.color = fastLane ? "#0f7a5a" : "#e25b2d";
        p.tang = 0;
      });
    } else if (scene === "policy") {
      const cols = 30;
      const gap = Math.min(13, (W * 0.42) / cols);
      const ox = cxLeft - (cols * gap) / 2;
      const oy = cy - 160;
      tiles.forEach((p, i) => {
        p.tx = ox + (i % cols) * gap;
        p.ty = oy + Math.floor(i / cols) * gap;
        const openRow = policyOpen && i % 3 === 0;
        p.color = openRow ? "#0f7a5a" : i < 540 ? "#e25b2d" : "#13231d";
        p.tsize = openRow ? gap * 0.68 : gap * 0.52;
        p.tang = openRow ? 0.785 : 0;
      });
    } else if (scene === "essays") {
      tiles.forEach((p, i) => {
        p.tx = (i / N) * W;
        p.ty = H * 0.86 + Math.sin(t * 0.001 + i * 0.06) * 14;
        p.tsize = 2.8;
        p.color = i % 5 === 0 ? "#e25b2d" : "#204ce5";
        p.tang = 0;
      });
    } else if (scene === "ring") {
      const r = Math.min(W, H) * 0.42;
      tiles.forEach((p, i) => {
        const a = (i / N) * Math.PI * 2 + t * 0.00018;
        p.tx = W / 2 + Math.cos(a) * r + Math.sin(i * 1.3) * 8;
        p.ty = H / 2 + Math.sin(a) * r + Math.cos(i * 1.3) * 8;
        p.tsize = 3.2;
        p.color = i % 12 === 0 ? "#e25b2d" : i % 3 === 0 ? "#204ce5" : "#0f7a5a";
        p.tang = a;
      });
    }
  }

  let hovered = null;
  function tick(t) {
    computeTargets(t);
    ctx.clearRect(0, 0, W, H);

    // Subtle scene annotations rendered right onto the canvas
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = "rgba(19, 35, 29, 0.55)";
    if (scene === "race") {
      const x0 = W > 900 ? W * 0.48 : W * 0.1;
      ctx.fillText("800 DPU · finishes 13× faster (2.4× cheaper)", x0, H * 0.5 - 108);
      ctx.fillText("120 DPU · still running…", x0, H * 0.5 + 32);
    } else if (scene === "regions") {
      const cxLeft = W > 900 ? W * 0.28 : W * 0.5;
      const baseW = Math.min(420, W * 0.44);
      ["US", "IN", "APAC", "EMEA"].forEach((lbl, idx) => {
        ctx.fillText(lbl, cxLeft - baseW / 2 + idx * (baseW / 3) - 10, H * 0.5 - 142);
      });
    } else if (scene === "burst" && burstMode === "chaos") {
      ctx.fillStyle = "#e25b2d";
      ctx.fillText("503 SLOWDOWN ZONE", W > 900 ? W * 0.56 : 24, H * 0.5 - 196);
    }

    hovered = null;
    for (let i = 0; i < tiles.length; i++) {
      const p = tiles[i];
      let dx = p.tx - p.x;
      let dy = p.ty - p.y;

      // playful cursor push
      if (mouse.active && scene === "scatter") {
        const mx = p.x - mouse.x;
        const my = p.y - mouse.y;
        const dist = Math.hypot(mx, my);
        if (dist < 110 && dist > 1) {
          const push = ((110 - dist) / 110) * 14;
          dx += (mx / dist) * push;
          dy += (my / dist) * push;
        }
        if (dist < 18 && !hovered) hovered = p;
      }

      p.x += dx * 0.095;
      p.y += dy * 0.095;
      p.size += (p.tsize - p.size) * 0.1;
      p.ang += (p.tang - p.ang) * 0.1;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.ang);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = scene === "essays" ? 0.55 : 0.9;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    if (hovered && mouse.active) {
      hoverPill.hidden = false;
      hoverPill.textContent = hovered.group;
      hoverPill.style.left = `${mouse.x}px`;
      hoverPill.style.top = `${mouse.y}px`;
    } else {
      hoverPill.hidden = true;
    }

    requestAnimationFrame(tick);
  }

  addEventListener("resize", resize);
  addEventListener("pointermove", (e) => {
    mouse = { x: e.clientX, y: e.clientY, active: true };
  });
  addEventListener("pointerleave", () => (mouse.active = false));

  /* ---------- Scroll beats & dot nav ---------- */
  const beats = [...document.querySelectorAll(".beat")];
  $("#dots-nav").innerHTML = beats
    .map((b, i) => `<a href="#${b.id}" data-label="${esc(b.dataset.label)}" class="${i === 0 ? "is-active" : ""}"></a>`)
    .join("");
  const navDots = [...document.querySelectorAll("#dots-nav a")];

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        scene = en.target.dataset.scene;
        if (scene === "race") raceStart = performance.now();
        navDots.forEach((d) => d.classList.toggle("is-active", d.getAttribute("href") === "#" + en.target.id));
      });
    },
    { threshold: 0.45 }
  );
  beats.forEach((b) => obs.observe(b));

  /* ---------- Interactive beat buttons ---------- */
  document.querySelectorAll("[data-burst]").forEach((btn) =>
    btn.addEventListener("click", () => {
      burstMode = btn.dataset.burst;
      document.querySelectorAll("[data-burst]").forEach((b) => b.classList.toggle("is-on", b === btn));
    })
  );
  $("#replay-race").addEventListener("click", () => (raceStart = performance.now()));
  $("#flip-policy").addEventListener("click", (e) => {
    policyOpen = !policyOpen;
    e.currentTarget.classList.toggle("is-on", policyOpen);
    e.currentTarget.textContent = policyOpen ? "Rule added — gates open (reset)" : "Add allow rule row →";
  });

  /* ---------- Essays ---------- */
  const fmtDate = (iso) =>
    new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#essay-row").innerHTML = D.articles
    .map(
      (a) => `
      <button type="button" class="essay-pill" data-art="${esc(a.id)}">
        <span>${fmtDate(a.date)} · ${a.read} min</span>
        <b>${esc(a.title)}</b>
        <small>Read essay →</small>
      </button>`
    )
    .join("");

  const scrim = $("#scrim"), recSheet = $("#record-sheet"), essaySheet = $("#essay-sheet");
  const closeAll = () => {
    scrim.hidden = true; recSheet.hidden = true; essaySheet.hidden = true; document.body.style.overflow = "";
  };
  const openRecord = () => {
    recSheet.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  };
  $("#record-open").addEventListener("click", openRecord);
  $("#record-open-2").addEventListener("click", openRecord);
  $("#record-close").addEventListener("click", closeAll);
  $("#essay-close").addEventListener("click", closeAll);
  scrim.addEventListener("click", closeAll);
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

  $("#essay-row").addEventListener("click", (e) => {
    const b = e.target.closest("[data-art]");
    if (!b) return;
    const a = D.articles.find((x) => x.id === b.dataset.art);
    if (!a) return;
    $("#essay-meta").textContent = `${a.platform} · ${fmtDate(a.date)} · ${a.read} min`;
    $("#essay-ext").href = a.url;
    $("#essay-title").textContent = a.title;
    $("#essay-prose").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    essaySheet.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  });

  $("#record-body").innerHTML =
    D.experience
      .map(
        (j) => `
      <div class="rec-job">
        <h3>${esc(j.role)} — <em>${esc(j.org)}</em></h3>
        <div class="meta">${esc(j.period)} · ${esc(j.place)}</div>
        <ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        <div class="rec-tags">${j.stack.map(esc).join(" · ")}</div>
        <p class="mono" style="font-size:0.68rem;color:#4b5d56;margin-top:8px">${esc(j.officialTitle)} · ${esc(j.caveat)}</p>
      </div>`
      )
      .join("") +
    `<div class="rec-job"><h3>Public code</h3><ul>${D.sideProjects
      .map((p) => `<li><a href="${esc(p.url)}" target="_blank" rel="noopener"><strong>${esc(p.title)}</strong></a> — ${esc(p.summary)}</li>`)
      .join("")}</ul></div>` +
    `<div class="rec-job"><h3>Community · ${esc(D.community.eventTitle)}</h3><p style="font-size:0.9rem;color:#4b5d56">${esc(D.community.copy[0])}</p><img class="rec-photo" src="${esc(D.community.photo)}" alt="${esc(D.community.photoAlt)}"></div>`;

  resize();
  requestAnimationFrame(tick);
})();

