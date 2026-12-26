(() => {
  const D = window.PORTFOLIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Stats ---------- */
  $("#stats").innerHTML = D.stats
    .map(
      (s) => `
      <div class="stat">
        <div class="stat__val">${esc(s.value)}${s.unit ? `<span>${esc(s.unit)}</span>` : ""}</div>
        <p class="stat__label">${esc(s.label)}</p>
      </div>`
    )
    .join("");

  /* ---------- Cases (Assumption -> Proof) ---------- */
  const marginText = $("#active-margin-text");
  const marginMeta = $("#active-margin-meta");
  const casesEl = $("#cases");

  function renderCases(openId = D.cases[0].id) {
    casesEl.innerHTML = D.cases
      .map((c) => {
        const isOpen = c.id === openId;
        return `
        <article class="case ${isOpen ? "is-open" : ""}" data-id="${esc(c.id)}">
          <button type="button" class="case__head" aria-expanded="${isOpen}">
            <span class="case__num">${esc(c.num)}</span>
            <span>
              <h3 class="case__title">${esc(c.title)}</h3>
              <span class="case__sub">${esc(c.subtitle)}</span>
            </span>
            <span class="case__toggle">${isOpen ? "Hide proof" : "Inspect proof"}</span>
          </button>
          <p class="case__myth"><strong>Assumption</strong><s>${esc(c.myth)}</s></p>
          ${
            isOpen
              ? `
            <div class="case__body">
              <div class="case__reality"><strong>Verified finding</strong>${esc(c.reality)}</div>
              ${c.body.map((p) => `<p>${esc(p)}</p>`).join("")}
              <ul class="case__facts">
                ${c.facts.map(([k, v]) => `<li><b>${esc(k)}</b>${esc(v)}</li>`).join("")}
              </ul>
            </div>`
              : ""
          }
        </article>`;
      })
      .join("");

    const active = D.cases.find((c) => c.id === openId) || D.cases[0];
    marginText.textContent = active.marginNote;
    marginMeta.textContent = `Entry ${active.num} · ${active.facts[active.facts.length - 1][1]}`;
  }

  casesEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".case__head");
    if (!btn) return;
    const id = btn.closest(".case").dataset.id;
    const currentlyOpen = btn.getAttribute("aria-expanded") === "true";
    renderCases(currentlyOpen ? "" : id);
  });

  renderCases();

  /* ---------- Experience (Prose / YAML toggle) ---------- */
  $("#experience-prose").innerHTML = D.experience
    .map(
      (job) => `
      <article class="exp">
        <div class="exp__top">
          <h3 class="exp__role">${esc(job.role)} <span class="exp__org">at ${esc(job.org)}</span></h3>
          <span class="exp__period">${esc(job.period)} · ${esc(job.place)}</span>
        </div>
        <p class="exp__summary">${esc(job.summary)}</p>
        <ul class="exp__bullets">${job.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        <div class="exp__meta">${job.stack.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <p class="exp__note">${esc(job.officialTitle)} — ${esc(job.caveat)}</p>
      </article>`
    )
    .join("");

  // Pretty highlighted YAML view mimicking repo/ frontmatter conventions
  const yamlLines = [
    `<span class="yc"># Rendered from verified record (redacted public view)</span>`,
    `<span class="yk">candidate</span>: <span class="ys">"${esc(D.person.name)}"</span>`,
    `<span class="yk">location</span>: <span class="ys">"${esc(D.person.location)}"</span>`,
    `<span class="yk">visibility</span>: <span class="ys">public</span>`,
    `<span class="yk">through_line</span>: <span class="ys">"${esc(D.person.throughLine)}"</span>`,
    `<span class="yk">experience</span>:`,
    ...D.experience.flatMap((j) => [
      `  - <span class="yk">org</span>: <span class="ys">"${esc(j.org)}"</span>`,
      `    <span class="yk">role</span>: <span class="ys">"${esc(j.role)}"</span>`,
      `    <span class="yk">period</span>: <span class="ys">"${esc(j.period)}"</span>`,
      `    <span class="yk">mode</span>: <span class="ys">"${esc(j.place)}"</span>`,
      `    <span class="yk">caveat</span>: <span class="ys">"${esc(j.caveat)}"</span>`,
      `    <span class="yk">stack</span>: [${j.stack.map((s) => `<span class="ys">${esc(s)}</span>`).join(", ")}]`,
    ]),
    `<span class="yk">education</span>:`,
    `  <span class="yk">degree</span>: <span class="ys">"${esc(D.person.education.degree)}"</span>`,
    `  <span class="yk">school</span>: <span class="ys">"${esc(D.person.education.school)}"</span>`,
    `  <span class="yk">dates</span>: <span class="ys">"${esc(D.person.education.dates)}"</span>`,
  ];
  $("#experience-yaml").innerHTML = yamlLines.join("\n");

  const viewBtns = document.querySelectorAll("[data-view]");
  viewBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      const mode = btn.dataset.view;
      viewBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      $("#experience-prose").hidden = mode !== "prose";
      $("#experience-yaml").hidden = mode !== "yaml";
      $("#format-badge").textContent = `view: ${mode}`;
    })
  );

  /* ---------- Articles + Built-in Reader ---------- */
  const fmtDate = (iso) =>
    new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  $("#articles").innerHTML = D.articles
    .map(
      (a) => `
      <li class="article">
        <button type="button" class="article__btn" data-article="${esc(a.id)}">
          <span class="article__date">${fmtDate(a.date)}</span>
          <span>
            <h3 class="article__title">${esc(a.title)}</h3>
            <p class="article__sum">${esc(a.summary)}</p>
          </span>
          <span class="article__read">${a.read} min · Read →</span>
        </button>
      </li>`
    )
    .join("");

  const reader = $("#reader");
  const backdrop = $("#reader-backdrop");
  function openArticle(id) {
    const a = D.articles.find((x) => x.id === id);
    if (!a) return;
    $("#reader-meta").textContent = `${a.platform} · ${fmtDate(a.date)} · ${a.read} min read`;
    $("#reader-ext").href = a.url;
    $("#reader-title").textContent = a.title;
    $("#reader-content").innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    reader.hidden = false;
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    $("#reader-close").focus();
  }
  function closeArticle() {
    reader.hidden = true;
    backdrop.hidden = true;
    document.body.style.overflow = "";
  }
  $("#articles").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-article]");
    if (btn) openArticle(btn.dataset.article);
  });
  $("#reader-close").addEventListener("click", closeArticle);
  backdrop.addEventListener("click", closeArticle);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !reader.hidden) closeArticle();
  });

  /* ---------- Ways & Side Projects & Toolkit & Community ---------- */
  $("#ways").innerHTML = D.ways
    .map(
      (w) => `
      <li class="way">
        <span class="way__num">${esc(w.num)}</span>
        <h3>${esc(w.title)}</h3>
        <p>${esc(w.body)}</p>
        <div class="way__proof">${esc(w.proof)}</div>
      </li>`
    )
    .join("");

  $("#side-projects").innerHTML = D.sideProjects
    .map(
      (p) => `
      <a class="side-card" href="${esc(p.url)}" target="_blank" rel="noopener">
        <h3><span>${esc(p.title)}</span><span class="mono muted" style="font-size:0.7rem">${esc(p.year)} ↗</span></h3>
        <p>${esc(p.summary)}</p>
        <div class="side-card__stack">${p.stack.map(esc).join(" · ")}</div>
      </a>`
    )
    .join("");

  $("#toolkit-compact").innerHTML = D.toolkit
    .map((g) => `<div><b>${esc(g.group)}</b><span>${g.items.map(esc).join(", ")}</span></div>`)
    .join("");

  $("#community-copy").innerHTML =
    D.community.copy.map((p) => `<p>${esc(p)}</p>`).join("") +
    `<p><a class="inline-link mono" style="font-size:0.78rem" href="${esc(D.community.eventLink)}" target="_blank" rel="noopener">See Crackathon photos ↗</a></p>`;
})();

