/* ==========================================================
   app.js — renders every page from SITE (data.js).

   Sections, in order:
     1. helpers, lookups, icons
     2. shared pieces (chips, badges, citation formatting)
     3. page renderers (home, research, publications, CV)
     4. live citation metrics
     5. hero figure (generated SVG)
     6. research map ("threads": areas → projects → papers)
     7. behaviour (nav, theme, filters, BibTeX copy, reveal, anchors)
     8. init

   Vanilla JS, no dependencies, no build step. A renderer only
   runs when its container exists on the page.
   ========================================================== */
(function () {
  "use strict";

  const D = window.SITE;
  if (!D) return;

  const doc = document;
  const SVGNS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============================================================
     1. HELPERS
     ============================================================ */
  const $ = (id) => doc.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
  const fmt = (n) => (typeof n === "number" ? n.toLocaleString("en-US") : (n == null ? "–" : String(n)));
  const pad2 = (n) => String(n).padStart(2, "0");

  const indexById = (list) => {
    const m = new Map(list.map((x) => [x.id, x]));
    return (id) => m.get(id);
  };
  const area = indexById(D.areas);
  const project = indexById(D.projects);
  const paper = indexById(D.papers);
  const talk = indexById(D.presentations);

  /* canonical on-site address of every kind of item */
  const url = {
    area: (id) => "research.html#area-" + id,
    project: (id) => "research.html#" + id,
    paper: (id) => "publications.html#pub-" + id,
    talk: (id) => "publications.html#poster-" + id,
  };
  const extAttrs = ' target="_blank" rel="noopener"';

  /* 16px stroke icons */
  const svgIcon = (body) =>
    '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  const ICON = {
    arrow: svgIcon('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'),
    link: svgIcon('<path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07l1.5-1.5"/>'),
    doc: svgIcon('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>'),
    folder: svgIcon('<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    talk: svgIcon('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/>'),
    quote: svgIcon('<path d="M7 17a4 4 0 0 1-4-4V7h6v6H6"/><path d="M18 17a4 4 0 0 1-4-4V7h6v6h-3"/>'),
    copy: svgIcon('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
    check: svgIcon('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    award: svgIcon('<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5"/>'),
    pin: svgIcon('<path d="M20 10c0 6.5-8 12-8 12s-8-5.5-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.6"/>'),
    cal: svgIcon('<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
  };

  /* one drawn mark per research area */
  const GLYPH = {
    /* a raw nanopore current trace */
    squiggle: '<path d="M2 12h2.1l1.3-5.4 1.6 9.6 1.5-6.7 1.4 4.5 1.5-2.7 1.6 5.7 1.4-4.3 1.5 2.3H22"/>',
    /* a clock face: aging */
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.2V12l3.2 2"/>',
    /* a distribution's bars: entropy */
    entropy: '<path d="M3.5 20.3h17"/><path d="M6.2 20.3V8.4M10.1 20.3V4.6M14 20.3v-8.1M17.9 20.3v-4.4"/>',
    /* a shield holding noise: differential privacy */
    shield: '<path d="M12 2.8 19 5.6v5.6c0 4.3-2.9 7.8-7 8.6-4.1-.8-7-4.3-7-8.6V5.6L12 2.8Z"/><circle cx="9.7" cy="10.5" r="1" fill="currentColor" stroke="none"/><circle cx="13.5" cy="9.1" r="1" fill="currentColor" stroke="none"/><circle cx="12.3" cy="13.7" r="1" fill="currentColor" stroke="none"/>',
    /* an utterance carrying a letter: language */
    glyph: '<path d="M6.4 4h11.2a2.6 2.6 0 0 1 2.6 2.6v6.8a2.6 2.6 0 0 1-2.6 2.6h-7.4l-4 3.6V16H6.4a2.6 2.6 0 0 1-2.6-2.6V6.6A2.6 2.6 0 0 1 6.4 4Z"/><path d="M9 13.1 11.8 7l2.8 6.1"/><path d="M9.9 11.3h3.8"/>',
    /* the double helix: genomics */
    helix: '<path d="M8 3.2c0 4.6 8 4.6 8 8.8s-8 4.2-8 8.8"/><path d="M16 3.2c0 4.6-8 4.6-8 8.8s8 4.2 8 8.8"/><path d="M9.6 7h4.8M9.6 17h4.8"/>',
    /* a cluster of cells: morphogenesis */
    cells: '<circle cx="9.1" cy="9.4" r="4.1"/><circle cx="15.1" cy="11" r="4.1"/><circle cx="10.9" cy="15.7" r="4.1"/>',
  };
  const glyph = (name) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (GLYPH[name] || GLYPH.entropy) + "</svg>";

  /* ============================================================
     2. SHARED PIECES
     ============================================================ */
  const areaVar = (id) => "var(--c-" + id + ")";
  const tile = (a, cls) =>
    `<span class="tile${cls ? " " + cls : ""}" style="--ac:${areaVar(a.id)}" aria-hidden="true">${glyph(a.icon)}</span>`;

  function chip(kind, id) {
    if (kind === "area") {
      const a = area(id);
      return a ? `<a class="chip chip-area" href="${url.area(id)}" style="--ac:${areaVar(id)}"><i aria-hidden="true"></i>${esc(a.label)}</a>` : "";
    }
    if (kind === "project") {
      const p = project(id);
      return p ? `<a class="chip" href="${url.project(id)}">${ICON.folder}<span>${esc(p.short || p.title)}</span></a>` : "";
    }
    if (kind === "paper") {
      const p = paper(id);
      return p ? `<a class="chip" href="${url.paper(id)}">${ICON.doc}<span>${esc((p.venueShort || p.venue) + " " + p.year)}</span></a>` : "";
    }
    if (kind === "talk") {
      const t = talk(id);
      return t ? `<a class="chip" href="${url.talk(id)}">${ICON.talk}<span>${esc(t.conf)}</span></a>` : "";
    }
    return "";
  }
  /* an action button: icon + label, external unless told otherwise */
  const act = (href, label, icon, external) =>
    `<a class="act" href="${esc(href)}"${external ? extAttrs : ""}>${icon}<span>${esc(label)}</span></a>`;

  const stageBadge = (p) => (p.stage ? `<span class="badge badge-stage">${esc(p.stage)}</span>` : "");
  function statusBadge(p) {
    if (p.status === "past") return `<span class="badge badge-quiet">${esc(p.years || "Past")}</span>`;
    return p.stage ? stageBadge(p) : '<span class="badge badge-active">Active</span>';
  }

  /* ---- publications ---- */
  const ME = "Srivastava P";
  const TYPE_LABEL = { journal: "Published", accepted: "Accepted", preprint: "Preprint" };
  const PUB_GROUPS = [
    ["journal", "Peer-reviewed publications"],
    ["accepted", "Accepted for publication"],
    ["preprint", "Preprints"],
  ];

  function authorsHtml(p, max) {
    let list = p.authors || [];
    const cut = max && list.length > max;
    if (cut) list = list.slice(0, max);
    return list.map((a) => (a === ME ? `<strong>${esc(a)}</strong>` : esc(a))).join(", ") + (cut ? ", et al." : "");
  }
  /* "IEEE Access 14, 184370–184389 (2026)." */
  function venueLine(p) {
    const venue = `<em>${esc(p.venue)}</em>`;
    if (p.type === "accepted") return `${venue}, accepted ${p.year}.`;
    let d = "";
    if (p.volume) d += p.volume + (p.issue ? `(${p.issue})` : "");
    if (p.pages) d += (d ? ", " : "") + p.pages;
    if (p.arxiv) d += (d ? ", " : "") + p.arxiv;
    return `${venue}${d ? " " + esc(d) : ""} (${p.year}).`;
  }
  const paperHref = (p) => p.doi || url.paper(p.id);

  /* BibTeX for one paper, built from the same fields the page shows */
  function bibtex(p) {
    const tex = (s) => String(s).replace(/é/g, "{\\'e}").replace(/[–—]/g, "--").replace(/&/g, "\\&");
    const authors = p.authors.map((a) => {
      const i = a.lastIndexOf(" ");
      if (i < 0) return a;
      return a.slice(0, i) + ", " + a.slice(i + 1).split("").join(". ") + ".";
    }).join(" and ");
    const skip = new Set(["with", "from", "that", "this", "under", "study", "data"]);
    const word = (p.title.toLowerCase().match(/[a-z]{4,}/g) || ["paper"]).find((w) => !skip.has(w)) || "paper";
    const key = p.authors[0].split(" ")[0].toLowerCase().replace(/[^a-z]/g, "") + p.year + word;
    const doi = (p.doi || "").replace(/^https?:\/\/doi\.org\//, "");

    const f = [["author", authors], ["title", "{" + p.title + "}"]];
    let kind = "article";
    if (p.type === "preprint") {
      kind = "misc";
      if (p.arxiv) { f.push(["eprint", p.arxiv], ["archivePrefix", "arXiv"]); }
      else f.push(["howpublished", p.venue], ["note", "Preprint"]);
    } else {
      f.push(["journal", p.venue]);
      if (p.volume) f.push(["volume", p.volume]);
      if (p.issue) f.push(["number", p.issue]);
      if (p.pages) f.push(["pages", p.pages]);
      if (p.type === "accepted") f.push(["note", "Accepted for publication"]);
    }
    f.push(["year", String(p.year)]);
    if (doi) f.push(["doi", doi]);
    return "@" + kind + "{" + key + ",\n" + f.map(([k, v]) => "  " + k + " = {" + tex(v) + "}").join(",\n") + "\n}";
  }

  /* ============================================================
     3. RENDERERS
     ============================================================ */

  /* ---- home: the numbers under the hero ---- */
  function renderStats(el) {
    const items = [
      { n: fmt(CITES.total), l: "Citations", metric: "total" },
      { n: fmt(CITES.hIndex), l: "h-index", metric: "hIndex" },
      { n: D.papers.length, l: "Papers and preprints" },
    ];
    el.innerHTML = items.map((s) =>
      `<div class="stat"><dt>${s.l}</dt><dd${s.metric ? ` data-metric="${s.metric}"` : ""}>${s.n}</dd></div>`
    ).join("");
  }

  /* ---- home: the three newest papers ---- */
  function renderLatest(el) {
    const items = D.papers.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 3);
    el.innerHTML = items.map((p, i) =>
      `<article class="latest-card reveal" style="--i:${i}">
         <p class="latest-meta"><span class="pill pill-${p.type}">${TYPE_LABEL[p.type]}</span><span>${esc(p.venueShort || p.venue)} · ${p.year}</span></p>
         <h3><a class="stretch" href="${esc(paperHref(p))}"${p.doi ? extAttrs : ""}>${esc(p.title)}</a></h3>
         <p class="latest-authors">${authorsHtml(p, 4)}</p>
         <p class="latest-go" aria-hidden="true">${p.doi ? "Read the paper" : "Details"} ${ICON.arrow}</p>
       </article>`
    ).join("");
  }

  /* ---- home: featured active projects, as an editorial list ---- */
  function renderFeatured(el) {
    const list = D.projects.filter((p) => p.featured && p.status === "active");
    el.innerHTML = list.map((p, i) => {
      const a = area(p.areas[0]);
      return `<li class="feature reveal" style="--ac:${areaVar(a.id)}">
          <span class="feature-n" aria-hidden="true">${pad2(i + 1)}</span>
          <div class="feature-head">
            ${tile(a)}
            <div>
              <h3><a class="stretch" href="${url.project(p.id)}">${esc(p.title)}</a></h3>
              <p class="feature-meta">${statusBadge(p)}<span>${p.areas.map((id) => esc(area(id).label)).join(" · ")}</span></p>
            </div>
          </div>
          <p class="feature-sum">${esc(p.summary)}</p>
          <span class="feature-go" aria-hidden="true">${ICON.arrow}</span>
        </li>`;
    }).join("");
  }

  /* ---- research page: map (section 6) + every project, filterable by area ---- */
  /* the whole card opens the most specific thing the project has */
  function projectDest(p) {
    const firstPaper = (p.papers || []).map(paper).find((x) => x && x.doi);
    if (firstPaper) return { href: firstPaper.doi, ext: true };
    const firstTalk = (p.presentations || []).map(talk).find((x) => x && x.url);
    if (firstTalk) return { href: firstTalk.url, ext: true };
    return { href: url.area(p.areas[0]), ext: false };
  }
  function projectCard(p) {
    const a = area(p.areas[0]);
    const d = projectDest(p);
    const chips = []
      .concat(p.areas.map((id) => chip("area", id)))
      .concat((p.papers || []).map((id) => chip("paper", id)))
      .concat((p.presentations || []).map((id) => chip("talk", id)));
    return `<article class="card project reveal" id="${p.id}" data-areas="${p.areas.join(" ")}" style="--ac:${areaVar(a.id)}">
        <header class="project-head">
          ${tile(a)}
          <div class="project-title">
            <h3><a class="stretch" href="${esc(d.href)}"${d.ext ? extAttrs : ""}>${esc(p.title)}</a></h3>
            ${p.with ? `<p class="project-with">${esc(p.with)}</p>` : ""}
          </div>
          <div class="project-badges">${statusBadge(p)}</div>
        </header>
        <p class="project-sum">${esc(p.summary)}</p>
        ${(p.tags || []).length ? `<p class="project-tags">${p.tags.map(esc).join(" · ")}</p>` : ""}
        <div class="chips">${chips.join("")}</div>
      </article>`;
  }
  function renderProjects(activeEl, pastEl) {
    if (activeEl) activeEl.innerHTML = D.projects.filter((p) => p.status === "active").map(projectCard).join("");
    if (pastEl) pastEl.innerHTML = D.projects.filter((p) => p.status === "past").map(projectCard).join("");
  }
  /* area filter above the project grids */
  function renderProjectFilter(el) {
    const count = (id) => D.projects.filter((p) => p.areas.includes(id)).length;
    el.innerHTML =
      `<button type="button" class="filter is-on" data-filter="all" aria-pressed="true">All <span>${D.projects.length}</span></button>` +
      D.areas.map((a) =>
        `<button type="button" class="filter" data-filter="${a.id}" aria-pressed="false" style="--ac:${areaVar(a.id)}"><i aria-hidden="true"></i>${esc(a.label)} <span>${count(a.id)}</span></button>`
      ).join("");

    const apply = (id) => {
      if (id !== "all" && !area(id)) id = "all";
      el.querySelectorAll(".filter").forEach((b) => {
        const on = b.dataset.filter === id;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      doc.querySelectorAll(".project").forEach((c) => {
        c.hidden = !(id === "all" || c.dataset.areas.split(" ").includes(id));
        if (!c.hidden) c.classList.add("is-in");
      });
      doc.querySelectorAll("[data-project-group]").forEach((g) => {
        g.hidden = !g.querySelector(".project:not([hidden])");
      });
      /* the area's one-line description lives here now that areas have no page of their own */
      const status = $("filter-status");
      if (status) {
        const n = doc.querySelectorAll(".project:not([hidden])").length;
        status.innerHTML = id === "all" ? "" :
          `<strong>${esc(area(id).label)}.</strong> ${esc(area(id).blurb)} <span>${n} project${n === 1 ? "" : "s"}.</span>`;
      }
    };
    el.addEventListener("click", (ev) => {
      const b = ev.target.closest(".filter");
      if (!b) return;
      apply(b.dataset.filter);
      const u = location.pathname + location.search;
      history.replaceState(null, "", b.dataset.filter === "all" ? u : u + "#area-" + b.dataset.filter);
    });
    return apply;
  }

  /* ---- publications page ---- */
  function pubItem(p) {
    const title = p.doi
      ? `<a class="stretch" href="${esc(p.doi)}"${extAttrs}>${esc(p.title)}</a>`
      : esc(p.title);
    return `<li class="pub reveal" id="pub-${p.id}">
        <span class="pub-year">${p.year}</span>
        <div class="pub-body">
          <h3 class="pub-title">${title}</h3>
          <p class="pub-authors">${authorsHtml(p)}</p>
          <p class="pub-venue">${venueLine(p)}</p>
          <div class="actions">
            ${p.doi ? act(p.doi, p.arxiv ? "arXiv" : "DOI", ICON.link, true) : ""}
            <span class="cite-slot" data-paper="${p.id}"></span>
            <button type="button" class="act" data-bibtex="${p.id}">${ICON.copy}<span>BibTeX</span></button>
            ${p.project ? chip("project", p.project) : ""}
          </div>
        </div>
      </li>`;
  }
  function renderPubs(el) {
    el.innerHTML = PUB_GROUPS.map(([type, label]) => {
      const list = D.papers.filter((p) => p.type === type);
      if (!list.length) return "";
      return `<section class="pub-group" aria-labelledby="pubs-${type}">
          <h2 class="group-label" id="pubs-${type}">${label}<span>${list.length}</span></h2>
          <ol class="pub-list">${list.map(pubItem).join("")}</ol>
        </section>`;
    }).join("");
    patchPubCites();
  }

  function talkItem(t) {
    const isTalk = String(t.kind).toLowerCase() === "talk";
    const heading = t.title || t.conf;
    const title = t.url
      ? `<a class="stretch" href="${esc(t.url)}"${extAttrs}>${esc(heading)}</a>`
      : esc(heading);
    const badges =
      `<span class="badge ${isTalk ? "badge-talk" : "badge-quiet"}">${esc(t.kind)}</span>` +
      (t.role ? `<span class="badge badge-quiet">${esc(t.role)}</span>` : "") +
      (t.note ? `<span class="badge badge-quiet">${esc(t.note)}</span>` : "");
    const actions =
      (t.project ? chip("project", t.project) : "") +
      (t.cert ? act(t.cert, "Certificate", ICON.award, true) : "");
    return `<li class="talk reveal${isTalk ? " is-talk" : ""}${t.status === "presented" ? "" : " is-muted"}" id="poster-${t.id}">
        <span class="pub-year">${t.year}</span>
        <div class="pub-body">
          <p class="talk-badges">${badges}</p>
          <h3 class="pub-title">${title}</h3>
          <p class="talk-conf">${t.title ? `<strong>${esc(t.conf)}</strong>${t.full ? " · " : ""}` : ""}${esc(t.full || "")}</p>
          <p class="talk-meta"><span>${ICON.pin}${esc(t.where)}</span><span>${ICON.cal}${esc(t.when)}</span></p>
          ${actions ? `<div class="actions">${actions}</div>` : ""}
        </div>
      </li>`;
  }
  function renderTalks(el) {
    el.innerHTML = D.presentations.map(talkItem).join("");
  }

  /* ---- CV page ---- */
  function renderCV(el) {
    const C = D.cv || {};
    const rows = (list) => (list || []).map((r) =>
      `<div class="cv-row">
         <div class="cv-when">${esc(r.when)}</div>
         <div class="cv-what">
           <h3>${esc(r.what)}</h3>
           ${r.where ? `<p class="cv-where">${esc(r.where)}</p>` : ""}
           ${(r.notes || []).map((n) => `<p>${n}</p>`).join("")}
         </div>
       </div>`
    ).join("");

    const pubs = PUB_GROUPS.map(([type, label]) => {
      const list = D.papers.filter((p) => p.type === type);
      if (!list.length) return "";
      return `<h3 class="cv-sub">${label}</h3>
        <ol class="cv-pubs">${list.map((p) =>
          `<li>${authorsHtml(p)}. ${esc(p.title)}. ${venueLine(p)}${
            p.doi ? ` <a class="cv-doi" href="${esc(p.doi)}" data-doi="${esc(p.doi.replace(/^https?:\/\/doi\.org\//, ""))}"${extAttrs}>${p.arxiv ? "arXiv" : "DOI"}</a>` : ""
          }</li>`
        ).join("")}</ol>`;
    }).join("");

    const talks = D.presentations.filter((t) => t.status === "presented").map((t) => {
      const kind = (t.role ? "Poster co-author" : t.kind);
      return `<div class="cv-row">
          <div class="cv-when">${t.year}</div>
          <div class="cv-what">
            <h3>${esc(t.title || t.conf)}</h3>
            <p>${esc(kind)}, ${esc(t.conf)}${t.full ? ", " + esc(t.full) : ""}, ${esc(t.where)}.</p>
          </div>
        </div>`;
    }).join("");

    const section = (id, title, body, cls) =>
      body ? `<section class="cv-section ${cls || "reveal"}" aria-labelledby="cv-${id}"><h2 id="cv-${id}">${title}</h2>${body}</section>` : "";

    const count = (n, one, many) => n + " " + (n === 1 ? one : many);
    const by = (type) => D.papers.filter((p) => p.type === type).length;
    const parts = [
      by("journal") && count(by("journal"), "peer-reviewed publication", "peer-reviewed publications"),
      by("accepted") && count(by("accepted"), "paper accepted for publication", "papers accepted for publication"),
      by("preprint") && count(by("preprint"), "preprint", "preprints"),
      D.presentations.length && count(D.presentations.length, "talk or poster", "talks and posters"),
    ].filter(Boolean);
    const listed = parts.length > 1 ? parts.slice(0, -1).join(", ") + ", and " + parts[parts.length - 1] : parts.join("");
    const pointer = listed &&
      `<p>${listed}. The full list, with DOIs, citation counts, and BibTeX, is on the publications page.</p>
       <a class="more" href="publications.html">Go to publications ${ICON.arrow}</a>`;

    el.innerHTML =
      section("education", "Education and training", rows(C.education)) +
      section("experience", "Research experience", rows(C.experience)) +
      section("pubs-pointer", "Publications and presentations", pointer, "screen-only reveal") +
      section("publications", "Publications", pubs, "print-only") +
      section("presentations", "Presentations", talks, "print-only") +
      section("service", "Teaching, mentoring, and service", rows(C.service)) +
      section("honors", "Honors and awards", rows(C.honors)) +
      section("skills", "Skills and languages",
        (C.skills ? `<p>${esc(C.skills)}</p>` : "") + (C.languages ? `<p>${esc(C.languages)}</p>` : ""));
  }

  /* ---- optional portrait: swaps the monogram for profile.photo ---- */
  function renderPortraits() {
    const src = (D.profile || {}).photo;
    if (!src) return;
    doc.querySelectorAll("[data-portrait]").forEach((el) => {
      const img = new Image();
      img.alt = "Portrait of " + D.profile.name;
      img.loading = "lazy";
      img.onload = () => { el.textContent = ""; el.appendChild(img); el.classList.add("has-photo"); };
      img.src = src;
    });
  }

  /* ============================================================
     4. LIVE CITATIONS — citations.json, refreshed from Scholar
     ============================================================ */
  let CITES = Object.assign({ perPaper: {} }, D.metrics || {});
  const scholarUrl = () => CITES.profile || (D.profile || {}).scholar || "#";

  function patchMetrics() {
    ["total", "hIndex", "i10Index"].forEach((k) => {
      doc.querySelectorAll('[data-metric="' + k + '"]').forEach((e) => { e.textContent = fmt(CITES[k]); });
    });
  }
  function patchPubCites() {
    const per = CITES.perPaper || {};
    doc.querySelectorAll(".cite-slot").forEach((slot) => {
      const c = per[slot.dataset.paper];
      slot.innerHTML = (typeof c === "number" && c > 0)
        ? `<a class="act act-cite" href="${esc(scholarUrl())}"${extAttrs} title="Citations on Google Scholar">${ICON.quote}<span>Cited by <b>${fmt(c)}</b></span></a>`
        : "";
    });
  }
  function renderCiteNote() {
    doc.querySelectorAll(".cite-note").forEach((el) => {
      let when = "";
      if (CITES.updated) {
        const d = new Date(CITES.updated + "T12:00:00");
        when = isNaN(d) ? CITES.updated : d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
      }
      el.innerHTML =
        `Citation counts from <a href="${esc(scholarUrl())}"${extAttrs}>Google Scholar</a>` +
        (when ? `, last synced ${esc(when)}.` : ".");
    });
  }
  function applyCites() { patchMetrics(); patchPubCites(); renderCiteNote(); }

  function loadCitations() {
    applyCites();
    /* same-origin citations.json, cache-busted once a day */
    const d = new Date();
    const stamp = "" + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate());
    fetch("citations.json?d=" + stamp)
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => {
        if (c && typeof c.total === "number") { CITES = Object.assign({}, CITES, c); applyCites(); }
      })
      .catch(() => { /* offline or opened from disk: keep the data.js fallback */ });
  }

  /* ============================================================
     5. HERO FIGURE — "one molecule at a time"
     ------------------------------------------------------------
     A schematic, not data. Top: a synthetic nanopore current
     trace. Middle: six DNA molecules read at the same nine CpG
     sites, drawn as a methylation lollipop plot (filled = marked).
     Bottom: the per-site average. Two pairs of neighbouring sites
     are shaded: both pairs average one half at every site, but in
     one pair the marks always travel together on a molecule and
     in the other they never do. Site averages cannot tell those
     apart; reading single molecules can.
     Deterministic (fixed seed), so it is identical on every visit.
     ============================================================ */
  function heroFigure(svg) {
    const W = 500, H = 392, X0 = 16, X1 = W - 16;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    let seed = 20261215;
    const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const mk = (tag, attrs, parent) => {
      const e = doc.createElementNS(SVGNS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(e);
      return e;
    };
    const label = (x, y, text, cls) => { mk("text", { x, y, class: cls || "hf-label" }).textContent = text; };

    /* ---- raw signal: dwell levels plus sensor noise ---- */
    label(X0, 16, "RAW SIGNAL · ONE READ");
    const TOP = 32, BOT = 104;
    [0, 0.5, 1].forEach((f) => mk("line", { class: "hf-grid", x1: X0, x2: X1, y1: BOT - f * (BOT - TOP), y2: BOT - f * (BOT - TOP) }));
    let d = "", x = X0, lvl = 0.5;
    while (x < X1 - 0.5) {
      lvl = Math.min(0.93, Math.max(0.07, lvl + (rnd() - 0.5) * 0.74));
      const xe = Math.min(X1, x + 7 + rnd() * 14);
      const yb = BOT - lvl * (BOT - TOP);
      d += (d ? "L" : "M") + x.toFixed(1) + " " + yb.toFixed(1);
      const n = Math.max(2, Math.round((xe - x) / 3));
      for (let s = 1; s <= n; s++) d += "L" + (x + ((xe - x) * s) / n).toFixed(1) + " " + (yb + (rnd() - 0.5) * 4.6).toFixed(1);
      x = xe;
    }
    mk("path", { class: "hf-trace", d });
    const scan = mk("g", { class: "hf-scan" });
    mk("line", { x1: X0, x2: X0, y1: TOP - 6, y2: BOT + 6 }, scan);

    /* ---- single molecules ---- */
    const SITES = [48, 98, 158, 184, 244, 304, 330, 392, 452];
    const READS = [
      [1, 0, 1, 1, 1, 1, 0, 0, 1],
      [1, 0, 0, 0, 1, 0, 1, 1, 1],
      [1, 1, 1, 1, 0, 0, 1, 0, 1],
      [0, 0, 0, 0, 1, 1, 0, 0, 1],
      [1, 0, 0, 0, 1, 1, 0, 1, 0],
      [1, 0, 1, 1, 0, 0, 1, 0, 1],
    ];
    const ROW0 = 188, ROWH = 26, AVG_BASE = 382, AVG_H = 26;

    /* the two neighbouring pairs the caption talks about */
    [[2, 3, "always together"], [5, 6, "never together"]].forEach(([a, b, text]) => {
      mk("rect", { class: "hf-pair", x: SITES[a] - 14, y: 160, width: SITES[b] - SITES[a] + 28, height: AVG_BASE - 160 + 6, rx: 9 });
      mk("text", { class: "hf-note", x: (SITES[a] + SITES[b]) / 2, y: 152, "text-anchor": "middle" }).textContent = text;
    });

    label(X0, 132, "SINGLE MOLECULES · SAME NINE SITES");
    READS.forEach((row, r) => {
      const y = ROW0 + r * ROWH;
      mk("line", { class: "hf-read", x1: X0, x2: X1, y1: y, y2: y });
      row.forEach((on, s) => {
        const g = mk("g", { class: "hf-pin", style: `--d:${250 + s * 55 + r * 35}ms` });
        mk("line", { class: "hf-stem", x1: SITES[s], x2: SITES[s], y1: y, y2: y - 6 }, g);
        mk("circle", { class: on ? "hf-on" : "hf-off", cx: SITES[s], cy: y - 11, r: 5 }, g);
      });
    });

    /* ---- site average ---- */
    label(X0, 344, "SITE AVERAGE");
    SITES.forEach((sx, s) => {
      const frac = READS.reduce((n, row) => n + row[s], 0) / READS.length;
      mk("rect", { class: "hf-track", x: sx - 5, y: AVG_BASE - AVG_H, width: 10, height: AVG_H, rx: 2.5 });
      mk("rect", { class: "hf-bar", x: sx - 5, y: AVG_BASE - frac * AVG_H, width: 10, height: frac * AVG_H, rx: 2.5 });
    });
  }

  /* ============================================================
     6. RESEARCH MAP — "threads"
     ------------------------------------------------------------
     Three columns of real links (areas → projects → papers) with
     an SVG layer of curves drawn between them. Projects are
     ordered by the average position of their areas and papers by
     the position of their project, which keeps crossings low.
     Hovering or focusing a node lights its whole thread.
     ============================================================ */
  function initThreads(root) {
    const svg = root.querySelector(".threads-links");
    const col = (name) => root.querySelector('[data-col="' + name + '"]');
    if (!svg || !col("area")) return;

    const areaPos = {};
    D.areas.forEach((a, i) => { areaPos[a.id] = i; });
    const bary = (p) => p.areas.reduce((s, id) => s + areaPos[id], 0) / p.areas.length;
    const projs = D.projects.slice().sort((a, b) => (areaPos[a.areas[0]] - areaPos[b.areas[0]]) || (bary(a) - bary(b)));
    const projPos = {};
    projs.forEach((p, i) => { projPos[p.id] = i; });
    const papers = D.papers.filter((p) => project(p.project)).sort((a, b) => (projPos[a.project] - projPos[b.project]) || (b.year - a.year));

    /* ---- nodes ---- */
    col("area").innerHTML = D.areas.map((a) => {
      const n = D.projects.filter((p) => p.areas.includes(a.id)).length;
      return `<a class="t-node t-area" href="${url.area(a.id)}" data-key="area:${a.id}" style="--ac:${areaVar(a.id)}">
          ${tile(a)}<span class="t-text"><span class="t-label" data-short="${esc(a.short)}">${esc(a.label)}</span><span class="t-sub">${n} project${n === 1 ? "" : "s"}</span></span>
        </a>`;
    }).join("");
    col("project").innerHTML = projs.map((p) =>
      `<a class="t-node t-project${p.status === "past" ? " is-past" : ""}" href="${url.project(p.id)}" data-key="project:${p.id}" data-status="${p.status}" style="--ac:${areaVar(p.areas[0])}">
         <i aria-hidden="true"></i><span class="t-label">${esc(p.short || p.title)}</span>${p.status === "past" ? `<span class="t-sub">${esc(p.years || "")}</span>` : ""}
       </a>`
    ).join("");
    col("paper").innerHTML = papers.map((p) =>
      `<a class="t-node t-paper" href="${url.paper(p.id)}" data-key="paper:${p.id}" data-status="${project(p.project).status}" style="--ac:${areaVar(project(p.project).areas[0])}" title="${esc(p.title)}">
         ${ICON.doc}<span class="t-label">${esc(p.venueShort || p.venue)}</span><span class="t-sub">${p.year}</span>
       </a>`
    ).join("");

    const nodeEl = {};
    root.querySelectorAll(".t-node").forEach((n) => { nodeEl[n.dataset.key] = n; });

    /* ---- links ---- */
    const links = [];
    const addLink = (from, to, colorId, primary) => {
      const el = doc.createElementNS(SVGNS, "path");
      el.setAttribute("class", "t-link" + (primary ? " is-primary" : ""));
      el.style.setProperty("--lc", areaVar(colorId));
      svg.appendChild(el);
      links.push({ from, to, el });
    };
    projs.forEach((p) => p.areas.forEach((id, i) => addLink("area:" + id, "project:" + p.id, id, i === 0)));
    papers.forEach((p) => addLink("project:" + p.project, "paper:" + p.id, project(p.project).areas[0], true));

    /* neighbours of a node: everything on a thread through it */
    function threadOf(key) {
      const keys = new Set([key]);
      const [kind] = key.split(":");
      const grow = (test) => links.forEach((l) => { if (test(l)) { keys.add(l.from); keys.add(l.to); } });
      if (kind === "area") {
        grow((l) => l.from === key);
        const mine = new Set(keys);
        grow((l) => mine.has(l.from) && l.from.startsWith("project:"));
      } else if (kind === "project") {
        grow((l) => l.from === key || l.to === key);
      } else {
        grow((l) => l.to === key);
        const mine = new Set(keys);
        grow((l) => mine.has(l.to) && l.to.startsWith("project:"));
      }
      return keys;
    }
    function light(key) {
      const keys = threadOf(key);
      root.classList.add("has-focus");
      Object.keys(nodeEl).forEach((k) => nodeEl[k].classList.toggle("is-lit", keys.has(k)));
      links.forEach((l) => l.el.classList.toggle("is-lit", keys.has(l.from) && keys.has(l.to)));
    }
    function clear() {
      root.classList.remove("has-focus");
      Object.keys(nodeEl).forEach((k) => nodeEl[k].classList.remove("is-lit"));
      links.forEach((l) => l.el.classList.remove("is-lit"));
    }
    root.querySelectorAll(".t-node").forEach((n) => {
      n.addEventListener("mouseenter", () => light(n.dataset.key));
      n.addEventListener("focus", () => light(n.dataset.key));
      n.addEventListener("mouseleave", clear);
      n.addEventListener("blur", clear);
    });

    /* ---- geometry ---- */
    const visible = (el) => !el.hidden && el.offsetParent !== null;
    function layout() {
      const r0 = root.getBoundingClientRect();
      if (!r0.width) return;
      svg.setAttribute("viewBox", `0 0 ${r0.width} ${r0.height}`);
      const box = {};
      Object.keys(nodeEl).forEach((k) => {
        if (!visible(nodeEl[k])) return;
        const r = nodeEl[k].getBoundingClientRect();
        box[k] = { l: r.left - r0.left, r: r.right - r0.left, y: r.top - r0.top + r.height / 2, h: r.height };
      });
      /* spread each node's links along its edge, in the order of the far end,
         so ribbons leave as a tidy fan instead of from a single point */
      const out = {}, inn = {};
      links.forEach((l) => {
        l.on = !!(box[l.from] && box[l.to]);
        if (!l.on) return;
        (out[l.from] = out[l.from] || []).push(l);
        (inn[l.to] = inn[l.to] || []).push(l);
      });
      const port = (list, key, farKey) => {
        if (!list) return;
        list.sort((a, b) => box[a[farKey]].y - box[b[farKey]].y);
        const step = Math.min(5, (box[key].h - 10) / Math.max(1, list.length));
        list.forEach((l, i) => { l[farKey === "to" ? "y1" : "y2"] = box[key].y + (i - (list.length - 1) / 2) * step; });
      };
      Object.keys(out).forEach((k) => port(out[k], k, "to"));
      Object.keys(inn).forEach((k) => port(inn[k], k, "from"));

      links.forEach((l) => {
        if (!l.on) { l.el.style.display = "none"; return; }
        const x1 = box[l.from].r + 2, x2 = box[l.to].l - 2, bend = (x2 - x1) * 0.5;
        l.el.style.display = "";
        l.el.setAttribute("d",
          `M${x1.toFixed(1)} ${l.y1.toFixed(1)}C${(x1 + bend).toFixed(1)} ${l.y1.toFixed(1)} ${(x2 - bend).toFixed(1)} ${l.y2.toFixed(1)} ${x2.toFixed(1)} ${l.y2.toFixed(1)}`);
      });
    }

    /* ---- "current / everything" switch ---- */
    function setScope(scope) {
      root.dataset.scope = scope;
      const current = scope === "current";
      root.querySelectorAll(".t-project, .t-paper").forEach((n) => { n.hidden = current && n.dataset.status === "past"; });
      D.areas.forEach((a) => {
        const n = D.projects.filter((p) => p.areas.includes(a.id) && (!current || p.status === "active")).length;
        nodeEl["area:" + a.id].hidden = !n;
        nodeEl["area:" + a.id].querySelector(".t-sub").textContent = n + " project" + (n === 1 ? "" : "s");
      });
      doc.querySelectorAll("[data-scope-btn]").forEach((b) => {
        const on = b.dataset.scopeBtn === scope;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      layout();
    }
    doc.querySelectorAll("[data-scope-btn]").forEach((b) => b.addEventListener("click", () => setScope(b.dataset.scopeBtn)));

    let raf = 0;
    const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); };
    if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(root);
    else window.addEventListener("resize", schedule);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(schedule);
    setScope(root.dataset.scope || "all");
  }

  /* ============================================================
     7. BEHAVIOUR
     ============================================================ */
  function setupNav() {
    const header = doc.querySelector(".site-header");
    const toggle = doc.querySelector(".nav-toggle");
    const nav = $("site-nav");
    if (!header) return;

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 6);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (!toggle || !nav) return;
    const close = () => {
      header.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    };
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
    doc.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    doc.addEventListener("click", (e) => { if (!header.contains(e.target)) close(); });
    window.matchMedia("(min-width: 821px)").addEventListener("change", close);
  }

  function setupTheme() {
    doc.querySelectorAll(".theme-toggle").forEach((b) => b.addEventListener("click", () => {
      if (typeof window.toggleTheme === "function") window.toggleTheme();
    }));
  }

  /* copy a paper's BibTeX entry */
  function setupBibtex() {
    const live = $("live");
    const copy = (text) => {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise((resolve, reject) => {
        const ta = doc.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.className = "sr-only";
        doc.body.appendChild(ta); ta.select();
        try { doc.execCommand("copy") ? resolve() : reject(new Error("copy failed")); } catch (e) { reject(e); }
        ta.remove();
      });
    };
    doc.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-bibtex]");
      if (!b) return;
      const p = paper(b.dataset.bibtex);
      if (!p) return;
      const label = b.querySelector("span");
      const done = (text, ok) => {
        b.classList.toggle("is-done", ok);
        b.querySelector("svg").outerHTML = ok ? ICON.check : ICON.copy;
        label.textContent = text;
        if (live) live.textContent = ok ? "BibTeX copied to clipboard." : "Could not copy BibTeX.";
        clearTimeout(b._t);
        b._t = setTimeout(() => {
          b.classList.remove("is-done");
          b.querySelector("svg").outerHTML = ICON.copy;
          label.textContent = "BibTeX";
        }, 1800);
      };
      copy(bibtex(p)).then(() => done("Copied", true), () => done("Copy failed", false));
    });
  }

  /* fade content in as it scrolls into view (CSS only hides it when html.js is set) */
  function setupReveal() {
    const els = doc.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    els.forEach((e) => io.observe(e));
  }

  /* sections that used to live on another page; old links are forwarded */
  const MOVED = { "research-map": "research.html#research-map" };

  /* go to page#anchor: an area anchor filters the project list; anything
     else is made visible, scrolled to, and briefly marked */
  function goTo(hash, applyFilter) {
    let id = "";
    try { id = decodeURIComponent(String(hash || "").replace(/^#/, "")); } catch (e) { return; }
    if (!id) return;
    const m = /^area-(.+)$/.exec(id);
    if (m && area(m[1]) && applyFilter) {
      applyFilter(m[1]);
      window.setTimeout(() => $("project-filter").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }), 140);
      return;
    }
    const el = $(id);
    if (!el) { if (MOVED[id]) location.replace(MOVED[id]); return; }
    if (el.hidden && applyFilter) applyFilter("all");
    el.classList.add("is-in");
    window.setTimeout(() => {
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      el.classList.add("flash");
      window.setTimeout(() => el.classList.remove("flash"), 2200);
    }, 140);
  }
  function setupAnchors(applyFilter) {
    goTo(location.hash, applyFilter);
    window.addEventListener("hashchange", () => goTo(location.hash, applyFilter));
    /* a link to the anchor already in the address bar fires no hashchange,
       so handle it here (for example, Contact clicked twice) */
    doc.addEventListener("click", (ev) => {
      const a = ev.target.closest("a[href*='#']");
      if (!a || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const u = new URL(a.href, location.href);
      if (u.pathname === location.pathname && u.hash && u.hash === location.hash) {
        ev.preventDefault();
        goTo(u.hash, applyFilter);
      }
    });
  }

  /* ============================================================
     8. INIT
     ============================================================ */
  function init() {
    setupNav();
    setupTheme();

    if ($("stats")) renderStats($("stats"));
    if ($("latest")) renderLatest($("latest"));
    if ($("featured")) renderFeatured($("featured"));
    if ($("projects-active") || $("projects-past")) renderProjects($("projects-active"), $("projects-past"));
    const applyFilter = $("project-filter") ? renderProjectFilter($("project-filter")) : null;
    if ($("pubs")) renderPubs($("pubs"));
    if ($("talks")) renderTalks($("talks"));
    if ($("cv-body")) renderCV($("cv-body"));
    renderPortraits();

    loadCitations();
    setupBibtex();
    if ($("hero-figure")) heroFigure($("hero-figure"));
    if ($("threads")) initThreads($("threads"));
    setupReveal();
    setupAnchors(applyFilter);

    doc.querySelectorAll("[data-year]").forEach((e) => { e.textContent = new Date().getFullYear(); });
    doc.querySelectorAll("[data-updated]").forEach((e) => { e.textContent = (D.profile || {}).updated || ""; });
    window.__siteReady = true;
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})();
