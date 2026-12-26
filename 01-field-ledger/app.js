(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Inject live archival canvas + vertical scroll-drawn red-pencil thread */
  const inkCanvas = document.createElement("canvas");
  inkCanvas.id = "ink-canvas";
  inkCanvas.setAttribute("aria-hidden", "true");
  document.body.prepend(inkCanvas);
  const thread = document.createElement("div");
  thread.className = "proof-thread";
  thread.innerHTML = `<i id="thread-fill"></i>`;
  document.body.prepend(thread);

  const ictx = inkCanvas.getContext("2d");
  let W = 0, H = 0, mx = -999, my = -999;
  const motes = Array.from({ length: 42 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 1.4,
    vy: 0.00018 + Math.random() * 0.0003, drift: Math.random() * 6.28,
    red: Math.random() < 0.18,
  }));
  function resizeCanvas() {
    W = innerWidth; H = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    inkCanvas.width = W * dpr; inkCanvas.height = H * dpr;
    ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawMotes(t) {
    ictx.clearRect(0, 0, W, H);
    for (const m of motes) {
      const x = m.x * W + Math.sin(t * 0.0006 + m.drift) * 20;
      const y = ((m.y * H + scrollY * (m.red ? -0.06 : -0.03) - t * m.vy * 40) % H + H) % H;
      const d = Math.hypot(x - mx, y - my);
      const bump = d < 120 ? (1 - d / 120) * 18 : 0;
      ictx.beginPath();
      ictx.arc(x + bump * 0.6, y, m.r, 0, Math.PI * 2);
      ictx.fillStyle = m.red ? "rgba(181,58,36,0.22)" : "rgba(23,25,28,0.12)";
      ictx.fill();
    }
    requestAnimationFrame(drawMotes);
  }
  addEventListener("resize", resizeCanvas);
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  resizeCanvas();
  requestAnimationFrame(drawMotes);

  /* Scroll-drawn red-pencil thread + active nav spy */
  const threadFill = $("#thread-fill");
  const navLinks = [...document.querySelectorAll(".nav a")];
  addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    threadFill.style.height = `${max > 0 ? Math.min(100, (scrollY / max) * 100) : 0}%`;
  }, { passive: true });

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  document.querySelectorAll("section[id], footer[id]").forEach((s) => spy.observe(s));

  /* ---------- Animated Stat Counters ---------- */
  $("#stats").innerHTML = D.stats
    .map(
      (s, i) => `
      <div class="stat rv">
        <div class="stat__val"><b data-target="${esc(s.value)}" data-idx="${i}">${esc(s.value)}</b>${s.unit ? `<span>${esc(s.unit)}</span>` : ""}</div>
        <p class="stat__label">${esc(s.label)}</p>
      </div>`
    )
    .join("");

  function animateStat(el) {
    const raw = el.dataset.target;
    const m = raw.match(/[\d,.]+/);
    if (!m) return;
    const prefix = raw.slice(0, m.index);
    const numStr = m[0];
    const hasComma = numStr.includes(",");
    const target = parseFloat(numStr.replace(/,/g, ""));
    const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
    const start = performance.now();
    const dur = 1100;
    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      let v = target * ease;
      const formatted = hasComma ? Math.round(v).toLocaleString("en-US") : v.toFixed(decimals);
      el.textContent = prefix + formatted;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = raw;
    }
    requestAnimationFrame(step);
  }
  const statObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      animateStat(en.target);
      statObs.unobserve(en.target);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll("[data-target]").forEach((el) => statObs.observe(el));

  /* ---------- Cases (Animated red-pencil strikethrough) ---------- */
  const marginCard = $("#active-margin");
  const marginText = $("#active-margin-text");
  const marginMeta = $("#active-margin-meta");
  const casesEl = $("#cases");

  function renderCases(openId = D.cases[0].id) {
    casesEl.innerHTML = D.cases
      .map((c) => {
        const isOpen = c.id === openId;
        return `
        <article class="case is-struck ${isOpen ? "is-open" : ""}" data-id="${esc(c.id)}">
          <button type="button" class="case__head" aria-expanded="${isOpen}">
            <span class="case__num">${esc(c.num)}</span>
            <span>
              <h3 class="case__title">${esc(c.title)}</h3>
              <span class="case__sub">${esc(c.subtitle)}</span>
            </span>
            <span class="case__toggle">${isOpen ? "Hide proof" : "Inspect proof"}</span>
          </button>
          <p class="case__myth"><strong>Assumption</strong><span class="strike">${esc(c.myth)}</span></p>
          ${isOpen ? `
            <div class="case__body">
              <div class="case__reality"><strong>Verified finding</strong>${esc(c.reality)}</div>
              <ul class="case__facts">${c.facts.map(([k, v]) => `<li><b>${esc(k)}</b>${esc(v)}</li>`).join("")}</ul>
            </div>` : ""}
        </article>`;
      })
      .join("");

    const active = D.cases.find((c) => c.id === openId) || D.cases[0];
    marginText.textContent = active.marginNote;
    marginMeta.textContent = `Entry ${active.num} · ${active.facts[active.facts.length - 1][1]}`;
    marginCard.classList.remove("is-pulse");
    void marginCard.offsetWidth;
    marginCard.classList.add("is-pulse");
  }

  casesEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".case__head");
    if (!btn) return;
    const id = btn.closest(".case").dataset.id;
    const open = btn.getAttribute("aria-expanded") === "true";
    renderCases(open ? "" : id);
  });
  renderCases();

  /* Trigger strikethrough draw smoothly on scroll */
  document.querySelectorAll(".case").forEach((el) => {
    el.classList.remove("is-struck");
    const o = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { setTimeout(() => en.target.classList.add("is-struck"), 220); o.unobserve(en.target); }
      });
    }, { threshold: 0.3 });
    o.observe(el);
  });

  /* ---------- Experience (Compact expandable rows / Animated YAML Typewriter) ---------- */
  $("#experience-prose").innerHTML = D.experience
    .map(
      (job, idx) => `
      <details class="exp rv" ${idx === 0 ? "open" : ""}>
        <summary class="exp__sum-row">
          <div>
            <h3 class="exp__role">${esc(job.role)} <span class="exp__org">at ${esc(job.org)}</span></h3>
            <span class="exp__period">${esc(job.period)} · ${esc(job.place)}</span>
          </div>
          <span class="exp__toggle mono">Details +</span>
        </summary>
        <div class="exp__drawer">
          <ul class="exp__bullets">${job.bullets.slice(0, 4).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
          <div class="exp__meta">${job.stack.slice(0, 8).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
          <p class="exp__note">${esc(job.caveat)}</p>
        </div>
      </details>`
    )
    .join("");

  const yamlLines = [
    `<span class="yc"># Verified public record</span>`,
    `<span class="yk">candidate</span>: <span class="ys">"${esc(D.person.name)}"</span>`,
    `<span class="yk">location</span>: <span class="ys">"${esc(D.person.location)}"</span>`,
    `<span class="yk">through_line</span>: <span class="ys">"${esc(D.person.throughLine)}"</span>`,
    `<span class="yk">experience</span>:`,
    ...D.experience.flatMap((j) => [
      `  - <span class="yk">org</span>: <span class="ys">"${esc(j.org)}"</span>`,
      `    <span class="yk">role</span>: <span class="ys">"${esc(j.role)}"</span>`,
      `    <span class="yk">period</span>: <span class="ys">"${esc(j.period)}"</span>`,
      `    <span class="yk">stack</span>: [${j.stack.map((s) => `<span class="ys">${esc(s)}</span>`).join(", ")}]`,
    ]),
    `<span class="yk">education</span>: <span class="ys">"${esc(D.person.education.degree)} · ${esc(D.person.education.dates)}"</span>`,
  ];
  let yamlTimer = 0;
  function playYaml() {
    clearInterval(yamlTimer);
    const box = $("#experience-yaml");
    box.innerHTML = "";
    let i = 0;
    yamlTimer = setInterval(() => {
      if (i >= yamlLines.length) return clearInterval(yamlTimer);
      box.innerHTML += (i ? "\n" : "") + yamlLines[i++];
    }, 65);
  }

  const viewBtns = document.querySelectorAll("[data-view]");
  viewBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      const mode = btn.dataset.view;
      viewBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      $("#experience-prose").hidden = mode !== "prose";
      $("#experience-yaml").hidden = mode !== "yaml";
      $("#format-badge").textContent = `view: ${mode}`;
      if (mode === "yaml") playYaml();
    })
  );

  /* ---------- Articles + Reader ---------- */
  const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#articles").innerHTML = D.articles
    .map(
      (a) => `<li class="article rv"><button type="button" class="article__btn" data-article="${esc(a.id)}"><span class="article__date">${fmtDate(a.date)}</span><span><h3 class="article__title">${esc(a.title)}</h3><p class="article__sum">${esc(a.summary)}</p></span><span class="article__read">${a.read} min · Read →</span></button></li>`
    )
    .join("");
  const reader = $("#reader"), backdrop = $("#reader-backdrop");
  const closeArticle = () => { reader.hidden = true; backdrop.hidden = true; document.body.style.overflow = ""; };
  $("#articles").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-article]");
    if (!btn) return;
    const a = D.articles.find((x) => x.id === btn.dataset.article);
    if (!a) return;
    $("#reader-meta").textContent = `${a.platform} · ${fmtDate(a.date)} · ${a.read} min read`;
    $("#reader-ext").href = a.url;
    $("#reader-title").textContent = a.title;
    $("#reader-content").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    reader.hidden = false; backdrop.hidden = false; document.body.style.overflow = "hidden";
    $("#reader-close").focus();
  });
  $("#reader-close").addEventListener("click", closeArticle);
  backdrop.addEventListener("click", closeArticle);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !reader.hidden) closeArticle(); });

  /* ---------- Ways (Short punchy aphorisms, zero text walls), Side, Toolkit, Community ---------- */
  $("#ways").innerHTML = D.ways.map((w) => `<li class="way rv"><span class="way__num">${esc(w.num)}</span><h3>${esc(w.title)}</h3><div class="way__proof">${esc(w.proof)}</div></li>`).join("");
  $("#side-projects").innerHTML = D.sideProjects.map((p) => `<a class="side-card rv" href="${esc(p.url)}" target="_blank" rel="noopener"><h3><span>${esc(p.title)}</span><span class="mono muted" style="font-size:0.7rem">${esc(p.year)} ↗</span></h3><p>${esc(p.summary)}</p><div class="side-card__stack">${p.stack.map(esc).join(" · ")}</div></a>`).join("");
  $("#toolkit-compact").innerHTML = D.toolkit.map((g) => `<div><b>${esc(g.group)}</b><span>${g.items.map(esc).join(", ")}</span></div>`).join("");
  $("#community-copy").innerHTML = D.community.copy.map((p) => `<p>${esc(p)}</p>`).join("") + `<p><a class="inline-link mono" style="font-size:0.78rem" href="${esc(D.community.eventLink)}" target="_blank" rel="noopener">See Crackathon photos ↗</a></p>`;

  /* Observe all animated reveals */
  const rvObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      rvObs.unobserve(en.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".rv, .section__title, .plate").forEach((el) => {
    el.classList.add("rv");
    rvObs.observe(el);
  });
})();
