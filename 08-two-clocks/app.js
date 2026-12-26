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

