(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* 9 widescreen hand-drawn engineering shots locked around ONE unmoving square system frame */
  const TAU = Math.PI * 2;
  const rn = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const NOISE = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 180;
    const g = c.getContext("2d"), d = g.createImageData(180, 180);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i+1] = d.data[i+2] = v; d.data[i+3] = 24; }
    g.putImageData(d, 0, 0); return c;
  })();

  let vaultOpen = false;
  const SHOTS = [
    {
      label: "I'm Hemanth. Keep your eye on the box in the middle.",
      draw(x, w, h, cx, cy, s, t) {
        x.fillStyle = "#0e1520"; x.fillRect(0, 0, w, h);
        // Hyderabad twilight skyline silhouette
        x.fillStyle = "#090e16";
        for (let i = 0; i < 26; i++) { const bw = w / 24, bh = h * (0.12 + 0.24 * rn(i + 4)); x.fillRect(i * bw, h - bh, bw - 3, bh); }
        // glowing screen box
        x.fillStyle = "#192638"; x.fillRect(cx - s, cy - s, s * 2, s * 2);
        x.strokeStyle = "#f2da55"; x.lineWidth = 4; x.strokeRect(cx - s, cy - s, s * 2, s * 2);
        for (let r = 0; r < 6; r++) {
          x.fillStyle = r === 2 ? "#f2da55" : "#6fc0d8";
          const lw = (0.35 + 0.45 * rn(r + 1)) * s * 1.6;
          x.fillRect(cx - s * 0.8, cy - s * 0.72 + r * s * 0.24, lw, s * 0.08);
        }
        if (Math.floor(t * 2) % 2 === 0) { x.fillStyle = "#f2da55"; x.fillRect(cx - s * 0.8, cy + s * 0.62, s * 0.14, s * 0.12); }
      },
    },
    {
      label: "860 GB raw. 7.2B rows stacked inside one partition.",
      draw(x, w, h, cx, cy, s, t) {
        x.fillStyle = "#14181f"; x.fillRect(0, 0, w, h);
        // stacked warehouse floor grid
        x.strokeStyle = "rgba(130,175,205,0.12)"; x.lineWidth = 2;
        for (let i = -8; i <= 8; i++) { x.beginPath(); x.moveTo(cx + i * s * 0.8, h * 0.78); x.lineTo(cx + i * s * 1.9, h); x.stroke(); }
        x.fillStyle = "#1f2a38"; x.fillRect(cx - s, cy - s, s * 2, s * 2);
        // dense parquet slices
        for (let r = 0; r < 9; r++) {
          const hot = r === 4;
          x.fillStyle = hot ? "#e0643a" : r % 2 ? "#2d4c68" : "#3a6080";
          const wobble = hot ? Math.sin(t * 5) * 4 : 0;
          x.fillRect(cx - s * 0.88 + wobble, cy - s * 0.88 + r * s * 0.195, s * 1.76, s * 0.15);
        }
        x.strokeStyle = "#f2da55"; x.lineWidth = 4; x.strokeRect(cx - s, cy - s, s * 2, s * 2);
      },
    },
    {
      label: "Tiny 10 KB files finished in 2 seconds. S3 screamed 503.",
      draw(x, w, h, cx, cy, s, t) {
        const shake = Math.sin(t * 36) * 5;
        x.fillStyle = "#241211"; x.fillRect(0, 0, w, h);
        // red warning glow
        const rg = x.createRadialGradient(cx, cy, s * 0.2, cx, cy, s * 3.2);
        rg.addColorStop(0, "rgba(224,84,58,0.45)"); rg.addColorStop(1, "rgba(224,84,58,0)");
        x.fillStyle = rg; x.fillRect(0, 0, w, h);
        // flying confetti tiny files!
        for (let i = 0; i < 42; i++) {
          const u = ((t * 0.7 + rn(i)) % 1);
          const ang = (rn(i + 2) - 0.5) * Math.PI * 1.8;
          const fx = cx + Math.cos(ang) * (s + u * w * 0.42);
          const fy = cy + Math.sin(ang) * (s + u * h * 0.52);
          x.save(); x.translate(fx, fy); x.rotate(t * 6 + i);
          x.fillStyle = i % 3 === 0 ? "#f2da55" : "#f0eee6";
          x.fillRect(-10, -6, 20, 12); x.restore();
        }
        x.fillStyle = "#d94630"; x.fillRect(cx - s + shake, cy - s, s * 2, s * 2);
        x.strokeStyle = "#fff"; x.lineWidth = 5; x.strokeRect(cx - s + shake, cy - s, s * 2, s * 2);
        x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
        x.font = `700 ${s * 0.9}px "Bebas Neue", sans-serif`;
        x.fillText("503", cx + shake, cy + 4);
      },
    },
    {
      label: "800 DPU beat 120 DPU — 13× faster and 2.4× cheaper.",
      draw(x, w, h, cx, cy, s, t) {
        x.fillStyle = "#111b19"; x.fillRect(0, 0, w, h);
        // dual side turbines flanking the box
        const rotor = (rx, ry, R, spd, col) => {
          x.save(); x.translate(rx, ry); x.rotate(t * spd);
          x.strokeStyle = col; x.lineWidth = R * 0.14;
          for (let k = 0; k < 6; k++) { x.rotate(TAU / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R); x.stroke(); }
          x.beginPath(); x.arc(0, 0, R, 0, TAU); x.lineWidth = R * 0.08; x.stroke();
          x.restore();
        };
        rotor(cx - s * 2.2, cy, s * 0.72, 0.7, "#d95d43");
        rotor(cx + s * 2.2, cy, s * 0.95, 5.2, "#7fd1a6");
        x.fillStyle = "#162622"; x.fillRect(cx - s, cy - s, s * 2, s * 2);
        x.strokeStyle = "#7fd1a6"; x.lineWidth = 4; x.strokeRect(cx - s, cy - s, s * 2, s * 2);
        x.fillStyle = "#7fd1a6"; x.textAlign = "center"; x.textBaseline = "middle";
        x.font = `700 ${s * 0.72}px "Bebas Neue", sans-serif`;
        x.fillText("13×", cx, cy);
      },
    },
    {
      label: `Policy as rows — added one rule, zero deploy. <button type="button" id="flip-gate">${vaultOpen ? "Close latch" : "Flip brass latch"}</button>`,
      draw(x, w, h, cx, cy, s, t) {
        x.fillStyle = vaultOpen ? "#13241d" : "#221a14"; x.fillRect(0, 0, w, h);
        // brass vault door in the center box
        x.fillStyle = vaultOpen ? "#2a5d48" : "#5a4228";
        x.fillRect(cx - s, cy - s, s * 2, s * 2);
        x.strokeStyle = vaultOpen ? "#7fd1a6" : "#e6b86a"; x.lineWidth = 6;
        x.strokeRect(cx - s, cy - s, s * 2, s * 2);
        // spinning wheel latch
        x.save(); x.translate(cx, cy); x.rotate(vaultOpen ? t * 0.8 + 1.2 : Math.sin(t) * 0.04);
        x.strokeStyle = vaultOpen ? "#a6f0cc" : "#f2da55"; x.lineWidth = s * 0.14;
        x.beginPath(); x.arc(0, 0, s * 0.56, 0, TAU); x.stroke();
        for (let k = 0; k < 4; k++) { x.rotate(TAU / 4); x.beginPath(); x.moveTo(-s * 0.56, 0); x.lineTo(s * 0.56, 0); x.stroke(); }
        x.restore();
      },
    },
    {
      label: "2nd AI hire at eTeam (with partner AI team). One path, four regions.",
      draw(x, w, h, cx, cy, s, t) {
        x.fillStyle = "#121b26"; x.fillRect(0, 0, w, h);
        const names = ["US", "IN", "APAC", "EMEA"];
        // center box splits neatly into 2x2 glowing windows
        for (let i = 0; i < 4; i++) {
          const ox = (i % 2 === 0 ? -1 : 1) * s * 0.52;
          const oy = (i < 2 ? -1 : 1) * s * 0.52;
          const pulse = 0.55 + 0.45 * Math.sin(t * 2.5 + i * 1.1);
          x.fillStyle = `rgba(122,199,224,${0.25 + pulse * 0.4})`;
          x.fillRect(cx + ox - s * 0.44, cy + oy - s * 0.44, s * 0.88, s * 0.88);
          x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
          x.font = `700 ${s * 0.34}px "Bebas Neue", sans-serif`;
          x.fillText(names[i], cx + ox, cy + oy);
        }
        x.strokeStyle = "#f2da55"; x.lineWidth = 4; x.strokeRect(cx - s, cy - s, s * 2, s * 2);
      },
    },
    {
      label: "Sparse services hid spikes behind zero days. Active days woke the radar.",
      draw(x, w, h, cx, cy, s, t) {
        x.fillStyle = "#0a1612"; x.fillRect(0, 0, w, h);
        x.fillStyle = "#0d1f19"; x.fillRect(cx - s, cy - s, s * 2, s * 2);
        x.strokeStyle = "#56a882"; x.lineWidth = 2;
        x.beginPath(); x.arc(cx, cy, s * 0.85, 0, TAU); x.stroke();
        x.beginPath(); x.arc(cx, cy, s * 0.5, 0, TAU); x.stroke();
        // rotating sweep arm
        const a = t * 1.9;
        x.fillStyle = "rgba(127,209,166,0.28)";
        x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, s * 0.86, a - 0.55, a); x.closePath(); x.fill();
        // glowing detected blip!
        const bx = cx + s * 0.42, by = cy - s * 0.34;
        x.fillStyle = "#f2da55"; x.beginPath(); x.arc(bx, by, 7 + Math.sin(t * 7) * 2.5, 0, TAU); x.fill();
        x.strokeStyle = "#f2da55"; x.lineWidth = 4; x.strokeRect(cx - s, cy - s, s * 2, s * 2);
      },
    },
    {
      label: `Steaming chai & a crossed-out schema. I write down where I got it wrong. <button type="button" id="open-essays">Read essays</button>`,
      draw(x, w, h, cx, cy, s, t) {
        x.fillStyle = "#2b211a"; x.fillRect(0, 0, w, h);
        // open cream notebook inside the exact center box!
        x.fillStyle = "#f0e8d6"; x.fillRect(cx - s, cy - s, s * 2, s * 2);
        x.strokeStyle = "#8a7a62"; x.lineWidth = 2;
        for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(cx - s * 0.72, cy - s * 0.55 + k * s * 0.28); x.lineTo(cx + s * 0.72, cy - s * 0.55 + k * s * 0.28); x.stroke(); }
        // big red X over the bad ER box
        x.strokeStyle = "#c93b28"; x.lineWidth = s * 0.1;
        x.beginPath(); x.moveTo(cx - s * 0.58, cy - s * 0.52); x.lineTo(cx + s * 0.58, cy + s * 0.52); x.moveTo(cx + s * 0.58, cy - s * 0.52); x.lineTo(cx - s * 0.58, cy + s * 0.52); x.stroke();
        // steaming glass of chai on the right
        const gx = cx + s * 1.9, gy = cy + s * 0.3;
        x.fillStyle = "#b87a46"; x.fillRect(gx - 28, gy - 32, 56, 70);
        x.strokeStyle = "#efe8da"; x.lineWidth = 3; x.strokeRect(gx - 30, gy - 54, 60, 94);
        for (let i = 0; i < 3; i++) {
          const u = (t * 0.35 + i / 3) % 1;
          x.fillStyle = `rgba(255,245,230,${0.25 * (1 - u)})`;
          x.beginPath(); x.arc(gx + Math.sin(u * 6 + i) * 14, gy - 68 - u * 70, 9 + u * 18, 0, TAU); x.fill();
        }
      },
    },
    {
      label: `Final shot — write me: <a href="mailto:hemanthreddyannem@gmail.com">hemanthreddyannem@gmail.com</a>`,
      draw(x, w, h, cx, cy, s, t) {
        x.fillStyle = "#0b1420"; x.fillRect(0, 0, w, h);
        // warm open door light beam spilling out
        const beam = x.createRadialGradient(cx, cy, s * 0.3, cx, cy, s * 4);
        beam.addColorStop(0, "rgba(242,218,85,0.5)"); beam.addColorStop(1, "rgba(242,218,85,0)");
        x.fillStyle = beam; x.fillRect(0, 0, w, h);
        x.fillStyle = "#f0be74"; x.fillRect(cx - s, cy - s, s * 2, s * 2);
        x.strokeStyle = "#fff"; x.lineWidth = 4; x.strokeRect(cx - s, cy - s, s * 2, s * 2);
        x.fillStyle = "#16120c"; x.beginPath(); x.arc(cx, cy - s * 0.16, s * 0.24, 0, TAU); x.fill();
        x.fillRect(cx - s * 0.32, cy + s * 0.12, s * 0.64, s * 0.88);
      },
    },
  ];

  const cv = $("#c"), ctx = cv.getContext("2d");
  const dots = $("#dots"), sub = $("#sub"), spacer = $("#spacer");
  spacer.innerHTML = SHOTS.map(() => "<section></section>").join("");
  SHOTS.forEach((_, i) => {
    const b = document.createElement("button"); b.type = "button"; b.innerHTML = "<i></i>";
    b.onclick = () => go(i); dots.append(b);
  });

  let cur = -1, t = 0, last = 0;
  const go = (i) => scrollTo({ top: Math.max(0, Math.min(SHOTS.length - 1, i)) * innerHeight, behavior: "instant" });

  function size() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.max(2, Math.min(1800, r.width * dpr));
    cv.height = Math.max(2, cv.width * r.height / r.width);
  }
  function render(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; t += dt;
    const p = scrollY / Math.max(1, innerHeight);
    const i = Math.max(0, Math.min(SHOTS.length - 1, Math.floor(p + 0.5)));
    if (i !== cur) {
      cur = i;
      sub.innerHTML = SHOTS[i].label;
      [...dots.children].forEach((b, j) => (j === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
      const fg = $("#flip-gate"); if (fg) fg.onclick = (e) => { e.stopPropagation(); vaultOpen = !vaultOpen; fg.textContent = vaultOpen ? "Close latch" : "Flip brass latch"; };
      const oe = $("#open-essays"); if (oe) oe.onclick = (e) => { e.stopPropagation(); openEssay(D.articles[0].id); };
    }
    const w = cv.width, h = cv.height, push = 1 + (p + 0.5 - i) * 0.04;
    ctx.setTransform(push, 0, 0, push, (w / 2) * (1 - push), (h / 2) * (1 - push));
    SHOTS[i].draw(ctx, w, h, w / 2, h / 2, Math.min(h * 0.28, w * 0.14), t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // film vignette + animated grain!
    const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.56);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.68)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "overlay";
    const o = Math.floor(t * 14);
    ctx.save(); ctx.translate(-(o * 53 % 180), -(o * 29 % 180));
    ctx.fillStyle = ctx.createPattern(NOISE, "repeat");
    ctx.fillRect(0, 0, w + 180, h + 180);
    ctx.restore(); ctx.globalCompositeOperation = "source-over";
    requestAnimationFrame(render);
  }

  $("#sticky").addEventListener("click", (e) => { if (!e.target.closest("a, button")) go(cur === SHOTS.length - 1 ? 0 : cur + 1); });
  addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    if (e.key === "Escape") closeAll();
  });

  const scrim = $("#scrim"), ed = $("#essay-d"), rd = $("#rec-d");
  const closeAll = () => { scrim.hidden = true; ed.hidden = true; rd.hidden = true; document.body.style.overflow = ""; };
  const openEssay = (id) => {
    const a = D.articles.find((x) => x.id === id); if (!a) return;
    $("#ed-meta").textContent = `${a.platform} · ${a.date} · ${a.read} min`;
    $("#ed-ext").href = a.url; $("#ed-title").textContent = a.title;
    $("#ed-prose").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    ed.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  };
  $("#rec-open").addEventListener("click", () => { rd.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden"; });
  $("#ed-close").addEventListener("click", closeAll); $("#rd-close").addEventListener("click", closeAll);
  scrim.addEventListener("click", closeAll);
  $("#rd-body").innerHTML = D.experience.map((j) => `<div class="rj"><h3>${esc(j.role)} — ${esc(j.org)}</h3><div style="font-size:0.7rem;color:#9c9c94">${esc(j.period)} · ${esc(j.place)}</div><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`).join("");

  addEventListener("resize", size);
  size();
  requestAnimationFrame(render);
})();
