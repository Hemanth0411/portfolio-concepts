(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Interactive FM Signal Tuner + Wave Canvas ---------- */
  const STATIONS = [
    {
      freq: "860 · SCALE",
      tag: "CHRYSELYS · DEV & STAGING",
      head: "860 GB raw. 7.2B rows in one partition.",
      body: "Sole backend & infra engineer on a pharma data platform (99 .tf files, custom DAG orchestrator, Cognito RBAC). Fixed skew and 2-second S3 burst failures that small runs never reveal.",
      color: "#f6e13b",
      waveAmp: 24,
      waveFreq: 0.045,
    },
    {
      freq: "400 · VOICE",
      tag: "ETEAM · TWO SYSTEMS",
      head: "4 web regions. Plus 1,000+ US calls a day.",
      body: "Extended a careers-page voice interview across US, India, APAC & EMEA (30–200+/mo; ~30% fewer 3rd-party calls). Separate from a US-only Telnyx phone screener doing 1,000+ calls/day.",
      color: "#8ff0c8",
      waveAmp: 18,
      waveFreq: 0.08,
    },
    {
      freq: "065 · ACCESS",
      tag: "SOLO · ~6.5 HRS HANDS-ON",
      head: "Added one rule row. Zero redeploy.",
      body: "Internal AWS access automation where policy lives in DynamoDB rows and Bedrock drafts reviewer notes. Deployed & demoed to leadership; pending formal review for wider rollout.",
      color: "#ff9c7a",
      waveAmp: 14,
      waveFreq: 0.03,
    },
    {
      freq: "100 · HONEST",
      tag: "PUBLIC ESSAYS · LINKEDIN",
      head: "AI didn't mislead me. I let it.",
      body: "Three plainspoken essays about unverified ER schemas, designing without real-world constraints, and catching yourself turning into a 'salted fish' when tools get fast.",
      color: "#d9c8ff",
      waveAmp: 28,
      waveFreq: 0.02,
    },
    {
      freq: "024 · IRL",
      tag: "CRACKATHON · CODEXP CLUB",
      head: "200+ students. 24 hours. Wifi held.",
      body: "Co-founded Codexp Club and ran my college's first 24-hour hackathon end to end. Learned a plan is judged by what happens when something breaks at 2 AM.",
      color: "#99e0ff",
      waveAmp: 20,
      waveFreq: 0.06,
    },
  ];

  let curStation = 0;
  const dial = $("#dial");
  const wave = $("#wave");
  const wctx = wave.getContext("2d");

  $("#dial-marks").innerHTML = STATIONS.map(
    (s, i) => `<button type="button" data-st="${i}" class="${i === 0 ? "is-on" : ""}">${s.freq.split(" ")[0]}</button>`
  ).join("");

  function setStation(idx) {
    curStation = idx;
    dial.value = String(idx);
    const s = STATIONS[idx];
    document.documentElement.style.setProperty("--accent", s.color);
    $("#freq-label").textContent = `FM ${s.freq}`;
    $("#sig-tag").textContent = s.tag;
    $("#sig-head").textContent = s.head;
    $("#sig-body").textContent = s.body;
    $("#dial-marks").querySelectorAll("button").forEach((b, i) => b.classList.toggle("is-on", i === idx));
  }
  dial.addEventListener("input", (e) => setStation(Number(e.target.value)));
  $("#dial-marks").addEventListener("click", (e) => {
    const b = e.target.closest("[data-st]");
    if (b) setStation(Number(b.dataset.st));
  });

  let phase = 0;
  function drawWave() {
    const s = STATIONS[curStation];
    const W = wave.width, H = wave.height;
    wctx.clearRect(0, 0, W, H);
    wctx.strokeStyle = "rgba(255,255,255,0.08)";
    wctx.beginPath();
    wctx.moveTo(0, H / 2);
    wctx.lineTo(W, H / 2);
    wctx.stroke();

    wctx.strokeStyle = s.color;
    wctx.lineWidth = 2.6;
    wctx.beginPath();
    for (let x = 0; x <= W; x += 4) {
      const y = H / 2 + Math.sin(x * s.waveFreq + phase) * s.waveAmp * Math.sin((x / W) * Math.PI);
      x === 0 ? wctx.moveTo(x, y) : wctx.lineTo(x, y);
    }
    wctx.stroke();
    phase += 0.08;
    requestAnimationFrame(drawWave);
  }
  drawWave();

  /* ---------- Flickable Story Sticker Deck ---------- */
  const STORIES = [
    {
      num: "CARD 01",
      verdict: "FIXED",
      bg: "#f6e13b",
      tilt: "-1.5deg",
      title: "The 2-second S3 503 storm",
      body: "A small write inherited a shuffle-sizing knob and committed thousands of tiny files in 2 seconds. Scaling the cluster UP made it explode faster. Fixed the sizing and added a 0.3 s source check.",
    },
    {
      num: "CARD 02",
      verdict: "DISPROVED",
      bg: "#ff9c7a",
      tilt: "1.4deg",
      title: "The 10× sizing myth",
      body: "Four optimization plans trusted one hardcoded multiplier. I checked it two independent ways — direct reads and live row counts — and proved it wasn't happening (one table actually shrank to 0.25×).",
    },
    {
      num: "CARD 03",
      verdict: "DEMOED",
      bg: "#8ff0c8",
      tilt: "-1deg",
      title: "Zero-deploy rule flip",
      body: "Best moment of the AWS access demo: adding a single rule row live in the UI, resubmitting an escalated request, and watching it auto-approve with zero deploy.",
    },
    {
      num: "CARD 04",
      verdict: "CAUGHT",
      bg: "#d9c8ff",
      tilt: "1.2deg",
      title: "The empty-day blindspot",
      body: "On sparse cloud services, zero-bill days pulled the rolling median to zero so real jumps never fired. Scoring active days caught a real Glue spike cleanly. (Figures computed; model picks wording only.)",
    },
    {
      num: "CARD 05",
      verdict: "PUBLISHED",
      bg: "#99e0ff",
      tilt: "-0.8deg",
      title: "The 'salted fish' warning",
      body: "Smart AI makes it effortless to skip DevTools, logs, and trade-offs. I write down raw options first, debate myself, and only then ask AI to connect the dots.",
    },
  ];
  let deckIdx = 0;
  function renderDeck() {
    const c = STORIES[deckIdx];
    $("#deck-count").textContent = `${deckIdx + 1} / ${STORIES.length}`;
    $("#deck-stage").innerHTML = `
      <div class="sticker-card" id="active-card" style="background:${c.bg};transform:rotate(${c.tilt})">
        <div class="sticker-card__top mono"><span>${c.num}</span><span class="verdict">${c.verdict}</span></div>
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.body)}</p>
        <div class="tap-hint mono">Tap card for next story →</div>
      </div>`;
    $("#active-card").addEventListener("click", nextCard);
  }
  function nextCard() {
    deckIdx = (deckIdx + 1) % STORIES.length;
    renderDeck();
  }
  $("#deck-next").addEventListener("click", nextCard);
  renderDeck();

  /* ---------- Honest Scoreboard ---------- */
  const WINS = [
    ["800 DPU beat 120 DPU", "2.4× cheaper and 13× faster on identical work."],
    ["Single-path multi-region", "Turned region into config so one function served US, India, APAC, and EMEA."],
    ["Correctness over cost", "Caught 68 vs 601 distinct codes internally inside the same run."],
    ["~30% fewer 3rd-party calls", "Async rework recovered interrupted interviews and cached lookups locally."],
    ["Fail-closed SQL grants", "No grant means zero rows leave Postgres on the cost dashboard (140/141 commits)."],
  ];
  const MISSES = [
    ["Trusted an AI ER schema", "System flow was right; foundation broke basic ER rules. Rebuilt manually (Essay 01)."],
    ["Built in isolation first", "Clean standalone design couldn't live inside an existing workspace (Essay 02)."],
    ["Retried without changing a variable", "Learned the hard way that an identical rerun is just a second bill."],
    ["Built blind in Secnode month 1", "Month 2 rebuilt against the AppAgent paper and outperformed it. Now: prior art day one."],
    ["Don't fake empty feeds", "18 earlier cost anomalies disappeared with deleted source rows — left the empty feed honest."],
  ];
  $("#wins-list").innerHTML = WINS.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join("");
  $("#miss-list").innerHTML = MISSES.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join("");

  /* ---------- Essay Posters ---------- */
  const fmtDate = (iso) =>
    new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#posters").innerHTML = D.articles
    .map(
      (a, i) => `
      <button type="button" class="poster" data-essay="${esc(a.id)}">
        <span>ISSUE 0${i + 1} · ${fmtDate(a.date)} · ${a.read} MIN</span>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.summary)}</p>
        <b>READ FULL ESSAY →</b>
      </button>`
    )
    .join("");

  /* ---------- Drawers ---------- */
  const scrim = $("#scrim"), ez = $("#essay-z"), cvz = $("#cv-z");
  const closeAll = () => { scrim.hidden = true; ez.hidden = true; cvz.hidden = true; document.body.style.overflow = ""; };
  $("#posters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-essay]");
    if (!b) return;
    const a = D.articles.find((x) => x.id === b.dataset.essay);
    if (!a) return;
    $("#ez-meta").textContent = `${a.platform} · ${fmtDate(a.date)} · ${a.read} min`;
    $("#ez-ext").href = a.url;
    $("#ez-title").textContent = a.title;
    $("#ez-prose").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    ez.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden";
  });
  const openCV = () => { cvz.hidden = false; scrim.hidden = false; document.body.style.overflow = "hidden"; };
  $("#cv-open").addEventListener("click", openCV);
  $("#cv-open-2").addEventListener("click", openCV);
  $("#ez-close").addEventListener("click", closeAll);
  $("#cv-close").addEventListener("click", closeAll);
  scrim.addEventListener("click", closeAll);
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

  $("#cv-body").innerHTML = D.experience
    .map(
      (j) => `
      <div class="cv-job">
        <h3>${esc(j.role)} — ${esc(j.org)}</h3>
        <div class="mono muted" style="font-size:0.7rem">${esc(j.period)} · ${esc(j.place)}</div>
        <ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        <p class="mono muted" style="font-size:0.66rem;margin-top:8px">${esc(j.officialTitle)} · ${esc(j.caveat)}</p>
      </div>`
    )
    .join("") + `<p class="mono" style="font-size:0.72rem">${esc(D.person.education.degree)} · ${esc(D.person.education.school)} (${esc(D.person.education.dates)})</p>`;

  /* ---------- Copy Email Stamp ---------- */
  $("#copy-btn").addEventListener("click", (e) => {
    navigator.clipboard?.writeText(D.person.email).catch(() => {});
    const b = e.currentTarget;
    b.textContent = "COPIED!";
    b.classList.add("is-done");
    setTimeout(() => { b.textContent = "COPY"; b.classList.remove("is-done"); }, 1800);
  });
})();

