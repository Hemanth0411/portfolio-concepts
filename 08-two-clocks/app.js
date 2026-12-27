(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- 7 Chapters across a real 24-hour cycle ---------- */
  const BEATS = [
    {
      hour: "09:00",
      zone: "CAMPUS · HYDERABAD",
      bg: [243, 237, 225],
      fg: "#1d1a16",
      accent: "#b8562b",
      bgInv: "#f3ede1",
      angle: 0.25,
      title: `Final year.<br><em>Two clocks running.</em>`,
      body: "I'm Hemanth Reddy Annem — backend and AI engineer. Final year of a 4-year BS CS degree (Osmania University) completed while working full time. Scroll or drag the dial below.",
      actions: [],
    },
    {
      hour: "15:00",
      zone: "SHIFT START · ETEAM",
      bg: [236, 206, 166],
      fg: "#1d1a16",
      accent: "#a84420",
      bgInv: "#f3ede1",
      angle: 0.45,
      title: `One function.<br><em>Four time zones.</em>`,
      body: "Second AI engineer hired by eTeam (while still in college), working exclusively on eTeam projects alongside a partner AI team. I took a careers-page voice interview (ElevenLabs) from one region to US, India, APAC & EMEA (30–200+/mo; ~30% fewer 3rd-party calls) — separate from a US-only phone screener running 1,000+ calls/day.",
      actions: [],
    },
    {
      hour: "18:30",
      zone: "DUSK · BACKEND & EDGE",
      bg: [42, 54, 84],
      fg: "#f4efe6",
      accent: "#f0b464",
      bgInv: "#182136",
      angle: 0.62,
      title: `Python and TypeScript,<br><em>side by side.</em>`,
      body: "FastAPI backends alongside Cloudflare Workers (D1, R2, Hyperdrive for PostgreSQL), a scoped config manager, MCP servers (including PDF/Word generation), and a prompt-versioning agent tool. Plus mentoring two interns.",
      actions: [],
    },
    {
      hour: "21:00",
      zone: "NOW · CHRYSELYS BUILD",
      bg: [22, 30, 52],
      fg: "#f2ede4",
      accent: "#e8a856",
      bgInv: "#141c30",
      angle: 0.78,
      title: `Built from scratch.<br><em>Measured at 860 GB.</em>`,
      body: "Sole backend & infrastructure engineer on a pharma data engineering platform (dev & staging): 99 Terraform files, 10-stage Spark/Athena pipeline (7.2B rows in one partition), custom DynamoDB leases, Cognito RBAC, and 1,221/1,222 backend commits.",
      actions: [{ label: "Open full record", rec: true }],
    },
    {
      hour: "23:00",
      zone: "PRESSURE & PROOF",
      bg: [16, 20, 34],
      fg: "#eeeae2",
      accent: "#7fd1a6",
      bgInv: "#101422",
      angle: 0.9,
      title: `800 DPU beat 120 DPU.<br><em>13× faster. 2.4× cheaper.</em>`,
      body: "Caught a 2-second S3 503 burst caused by tiny files finishing too fast, disproved a 10× sizing constant two independent ways, and built a fail-closed cost dashboard (140/141 commits) + ~6.5 hr AWS access tool (demoed; pending review).",
      actions: [],
    },
    {
      hour: "02:00",
      zone: "CRACKATHON · 24 HRS",
      bg: [12, 14, 22],
      fg: "#f2ede4",
      accent: "#f0b464",
      bgInv: "#0c0e16",
      angle: 0.08,
      title: `200+ students.<br><em>Wifi still standing at 2 AM.</em>`,
      body: "Co-founded Codexp Club and ran my college's first 24-hour hackathon. Planned for what could go wrong in advance — because a plan is judged by what happens when something breaks.",
      actions: [{ label: "See Crackathon photos ↗", href: D.community.eventLink, ghost: true }],
    },
    {
      hour: "06:00",
      zone: "DAWN · HONEST NOTES",
      bg: [240, 232, 220],
      fg: "#1d1a16",
      accent: "#b8562b",
      bgInv: "#f0e8dc",
      angle: 0.2,
      title: `Write down the mistake.<br><em>Then ship again.</em>`,
      body: "Read my three published essays below — or write directly. Open to backend, cloud infrastructure, and applied AI roles.",
      actions: [
        { label: "AI Didn't Mislead Me", essay: "ai-didnt-mislead", ghost: true },
        { label: "Couldn't Exist", essay: "good-system", ghost: true },
        { label: "Getting Lazy", essay: "ai-lazy", ghost: true },
        { label: "hemanthreddyannem@gmail.com ↗", href: "mailto:hemanthreddyannem@gmail.com" },
      ],
    },
  ];

  const canvas = $("#dial");
  const ctx = canvas.getContext("2d");
  const stage = $("#stage");
  const hud = $("#hud");
  const scrub = $("#hour-scrub");
  let W = 0, H = 0, DPR = 1;
  let prog = 0, smoothP = 0, curBeat = -1;

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function setBeat(idx) {
    const b = BEATS[idx];
    $("#clock-read").textContent = b.hour;
    $("#clock-zone").textContent = b.zone;
    $("#s-title").innerHTML = b.title;
    $("#s-body").textContent = b.body;
    $("#s-actions").innerHTML = b.actions
      .map((a) => {
        if (a.href) return `<a class="act-btn ${a.ghost ? "act-btn--ghost" : ""}" href="${esc(a.href)}" ${a.href.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${esc(a.label)}</a>`;
        if (a.essay) return `<button type="button" class="act-btn act-btn--ghost" data-essay="${esc(a.essay)}">${esc(a.label)}</button>`;
        if (a.rec) return `<button type="button" class="act-btn" data-rec="1">${esc(a.label)}</button>`;
        return "";
      })
      .join("");
    [stage, hud].forEach((el) => {
      el.style.setProperty("--fg", b.fg);
      el.style.setProperty("--accent", b.accent);
      el.style.setProperty("--bg-inv", b.bgInv);
    });
  }

  function draw() {
    smoothP += (prog - smoothP) * 0.09;
    const fIdx = smoothP * (BEATS.length - 1);
    const i0 = Math.min(BEATS.length - 2, Math.floor(fIdx));
    const lt = clamp(fIdx - i0, 0, 1);

    const bg = `rgb(${Math.round(lerp(BEATS[i0].bg[0], BEATS[i0+1].bg[0], lt))},${Math.round(lerp(BEATS[i0].bg[1], BEATS[i0+1].bg[1], lt))},${Math.round(lerp(BEATS[i0].bg[2], BEATS[i0+1].bg[2], lt))})`;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Giant Swiss astronomical 24-hour dial positioned gracefully right (or centered on mobile)
    const cx = W > 880 ? W * 0.74 : W * 0.5;
    const cy = W > 880 ? H * 0.48 : H * 0.24;
    const R = W > 880 ? Math.min(W * 0.34, H * 0.42) : Math.min(W, H) * 0.22;
    const activeBeat = BEATS[Math.min(BEATS.length - 1, Math.round(fIdx))];
    const darkBg = activeBeat.fg !== "#1d1a16";

    // Outer engraved rings
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = darkBg ? "rgba(244,239,230,0.16)" : "rgba(29,26,22,0.15)";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R * 0.72, 0, Math.PI * 2); ctx.stroke();

    // 24 hour tick marks
    for (let h = 0; h < 24; h++) {
      const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
      const inner = h % 3 === 0 ? R - 18 : R - 9;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      ctx.strokeStyle = darkBg ? "rgba(244,239,230,0.38)" : "rgba(29,26,22,0.36)";
      ctx.lineWidth = h % 6 === 0 ? 2 : 1;
      ctx.stroke();

      if (h % 6 === 0) {
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = darkBg ? "rgba(244,239,230,0.65)" : "rgba(29,26,22,0.6)";
        const tx = Math.cos(a) * (R - 32);
        const ty = Math.sin(a) * (R - 32);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(h).padStart(2, "0"), tx, ty);
      }
    }

    // Highlighted 3 PM – 11 PM shift arc!
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.86, (15 / 24) * Math.PI * 2 - Math.PI / 2, (23 / 24) * Math.PI * 2 - Math.PI / 2);
    ctx.strokeStyle = activeBeat.accent;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.32;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Center watch-crystal inner diorama clip — EVERY HOUR renders a bespoke animated scene!
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.64, 0, Math.PI * 2);
    ctx.clip();
    const s = R * 0.64;
    const nowSec = performance.now() / 1000;
    const sceneIdx = Math.min(BEATS.length - 1, Math.round(fIdx));

    if (sceneIdx === 0) {
      // 09:00 — College desk + steaming chai + stacked textbooks
      ctx.fillStyle = "rgba(255,248,236,0.5)"; ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.fillStyle = "#5c4334"; ctx.fillRect(-s, s * 0.35, s * 2, s * 0.7);
      ctx.fillStyle = "#b8562b"; ctx.fillRect(-s * 0.56, s * 0.14, s * 0.66, s * 0.21);
      ctx.fillStyle = "#2b4d66"; ctx.fillRect(-s * 0.5, -s * 0.04, s * 0.56, s * 0.18);
      // chai glass + steam
      ctx.fillStyle = "#c0824a"; ctx.fillRect(s * 0.22, s * 0.04, s * 0.28, s * 0.31);
      ctx.strokeStyle = "#1d1a16"; ctx.lineWidth = 2; ctx.strokeRect(s * 0.21, -s * 0.08, s * 0.3, s * 0.43);
      for (let k = 0; k < 3; k++) {
        const u = (nowSec * 0.45 + k / 3) % 1;
        ctx.fillStyle = `rgba(29,26,22,${0.25 * (1 - u)})`;
        ctx.beginPath(); ctx.arc(s * 0.36 + Math.sin(u * 6 + k) * 6, -s * 0.14 - u * s * 0.42, 4 + u * 8, 0, Math.PI * 2); ctx.fill();
      }
    } else if (sceneIdx === 1) {
      // 15:00 — Spinning 4-region voice globe with live pulses!
      ctx.fillStyle = "rgba(255,242,220,0.45)"; ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.strokeStyle = "#a84420"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(4, Math.abs(Math.cos(nowSec * 0.7 + k * 1.05)) * s * 0.58), s * 0.58, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ["US", "IN", "AP", "EM"].forEach((lbl, k) => {
        const a = nowSec * 0.45 + k * Math.PI / 2;
        ctx.fillStyle = "#1d1a16"; ctx.beginPath(); ctx.arc(Math.cos(a) * s * 0.58, Math.sin(a) * s * 0.25, 5, 0, Math.PI * 2); ctx.fill();
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.fillText(lbl, Math.cos(a) * s * 0.74 - 6, Math.sin(a) * s * 0.34);
      });
    } else if (sceneIdx === 2) {
      // 18:30 — Dual Python / TypeScript lit edge towers
      ctx.fillStyle = "rgba(18,28,48,0.65)"; ctx.fillRect(-s, -s, s * 2, s * 2);
      [[-0.45, "#f0b464"], [0.05, "#7ac7e0"]].forEach(([ox, c], ti) => {
        ctx.fillStyle = "#111b2e"; ctx.fillRect(ox * s, -s * 0.42, s * 0.4, s * 0.9);
        for (let r = 0; r < 5; r++) {
          ctx.fillStyle = Math.sin(nowSec * 4 + r + ti * 2) > -0.2 ? c : "#26344f";
          ctx.fillRect(ox * s + 8, -s * 0.32 + r * s * 0.14, s * 0.4 - 16, 6);
        }
      });
    } else if (sceneIdx === 3) {
      // 21:00 — Humming 860 GB data rack with streaming bars
      ctx.fillStyle = "rgba(12,18,34,0.75)"; ctx.fillRect(-s, -s, s * 2, s * 2);
      for (let r = 0; r < 6; r++) {
        const w = (0.3 + 0.55 * (0.5 + 0.5 * Math.sin(nowSec * 2 + r * 1.1))) * s * 1.2;
        ctx.fillStyle = r === 2 ? "#e8a856" : "#4b7c9c";
        ctx.fillRect(-s * 0.6, -s * 0.46 + r * s * 0.17, w, s * 0.1);
      }
    } else if (sceneIdx === 4) {
      // 23:00 — Dual 13× spinning turbine vs slow 120 DPU
      ctx.fillStyle = "rgba(10,16,24,0.8)"; ctx.fillRect(-s, -s, s * 2, s * 2);
      [[-0.36, 0.8, "#de5d43", s * 0.24], [0.32, 5.2, "#7fd1a6", s * 0.34]].forEach(([ox, spd, c, rad]) => {
        ctx.save(); ctx.translate(ox * s, 0); ctx.rotate(nowSec * spd);
        ctx.strokeStyle = c; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < 5; k++) { ctx.rotate(Math.PI * 2 / 5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -rad); ctx.stroke(); }
        ctx.restore();
      });
    } else if (sceneIdx === 5) {
      // 02:00 — Crackathon stage lights + bouncing 200+ heads!
      ctx.fillStyle = "#0a0d16"; ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.fillStyle = "rgba(240,180,100,0.2)";
      ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(-s * 0.7, s * 0.6); ctx.lineTo(s * 0.7, s * 0.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f0b464"; ctx.fillRect(-s * 0.36, -s * 0.56, s * 0.72, 10);
      for (let k = 0; k < 18; k++) {
        const bx = -s * 0.68 + (k / 17) * s * 1.36;
        const by = s * 0.38 - Math.abs(Math.sin(nowSec * 4.2 + k * 0.9)) * 14;
        ctx.fillStyle = k % 3 === 0 ? "#f0b464" : "#8ea4c8";
        ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(bx - 5, by + 6, 10, 20);
      }
    } else {
      // 06:00 — Dawn sun rising behind an open cream notebook!
      ctx.fillStyle = "rgba(245,222,190,0.55)"; ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.fillStyle = "#e88b52";
      ctx.beginPath(); ctx.arc(0, s * 0.1 - Math.sin(nowSec * 0.6) * 6, s * 0.34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fffaf0"; ctx.fillRect(-s * 0.48, s * 0.14, s * 0.96, s * 0.48);
      ctx.strokeStyle = "#b8562b"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, s * 0.14); ctx.lineTo(0, s * 0.62); ctx.stroke();
    }
    ctx.restore();

    // Sweeping 24-hour clock hand driven directly by scroll/scrub
    const handAngle = (lerp(9, 30, smoothP) / 24) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(handAngle) * (R - 24), Math.sin(handAngle) * (R - 24));
    ctx.strokeStyle = activeBeat.accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Sun / moon orb sitting on dial rim
    ctx.beginPath();
    ctx.arc(Math.cos(handAngle) * (R * 0.86), Math.sin(handAngle) * (R * 0.86), 8, 0, Math.PI * 2);
    ctx.fillStyle = activeBeat.accent;
    ctx.fill();

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = activeBeat.fg;
    ctx.fill();
    ctx.restore();

    const snap = Math.min(BEATS.length - 1, Math.round(fIdx));
    if (snap !== curBeat) {
      curBeat = snap;
      setBeat(curBeat);
    }
    requestAnimationFrame(draw);
  }

  addEventListener("scroll", () => {
    const max = $("#track").offsetHeight - innerHeight;
    prog = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
    scrub.value = String(Math.round(prog * 600));
  }, { passive: true });

  scrub.addEventListener("input", (e) => {
    const v = Number(e.target.value) / 600;
    const max = $("#track").offsetHeight - innerHeight;
    scrollTo({ top: v * max });
    prog = v;
  });

  /* ---------- Drawers ---------- */
  const scrim = $("#scrim"), ed = $("#essay-d"), rd = $("#rec-d");
  const closeAll = () => { scrim.hidden = true; ed.hidden = true; rd.hidden = true; document.body.style.overflow = ""; };
  const openEssay = (id) => {
    const a = D.articles.find((x) => x.id === id);
    if (!a) return;
    $("#ed-meta").textContent = `${a.platform} · ${a.date} · ${a.read} min`;
    $("#ed-ext").href = a.url;
    $("#ed-title").textContent = a.title;
    $("#ed-prose").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    ed.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  };
  const openRec = () => { rd.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden"; };
  $("#rec-open").addEventListener("click", openRec);
  $("#ed-close").addEventListener("click", closeAll);
  $("#rd-close").addEventListener("click", closeAll);
  scrim.addEventListener("click", closeAll);
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
  $("#s-actions").addEventListener("click", (e) => {
    const eb = e.target.closest("[data-essay]");
    if (eb) return openEssay(eb.dataset.essay);
    if (e.target.closest("[data-rec]")) return openRec();
  });

  $("#rd-body").innerHTML = D.experience
    .map(
      (j) => `<div class="rj"><h3>${esc(j.role)} — ${esc(j.org)}</h3><div class="mono" style="font-size:0.66rem;color:#b8562b">${esc(j.period)} · ${esc(j.place)}</div><ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`
    )
    .join("");

  addEventListener("resize", resize);
  resize();
  setBeat(0);
  requestAnimationFrame(draw);
})();

