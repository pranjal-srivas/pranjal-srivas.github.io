/* ==========================================================
   app.js — renders every page from SITE (data.js), wires the
   nav + live Google Scholar citations, draws the generative
   hero art, and draws the interactive research map.
   Vanilla JS, no build step.
   ========================================================== */
(function () {
  "use strict";
  const D = window.SITE;
  if (!D) return;
  const SVGNS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* live citation metrics — seeded from data.js, refreshed from citations.json */
  let CITES = Object.assign({ perPaper: {} }, D.metrics || {});

  /* ---------- lookups ---------- */
  const areaById = (id) => D.areas.find((a) => a.id === id);
  const projById = (id) => D.projects.find((p) => p.id === id);
  const paperById = (id) => D.papers.find((p) => p.id === id);
  const presById = (id) => D.presentations.find((p) => p.id === id);
  const scholarUrl = () => CITES.profile || (D.profile || {}).scholar || "#";
  const fmt = (n) => (typeof n === "number" ? n.toLocaleString("en-US") : (n == null ? "—" : n));
  /* every area owns an accent hue, declared once in styles.css as --c-<id> */
  const areaColorVar = (id) => (id ? "var(--c-" + id + ")" : "");
  const primaryArea = (p) => ((p.areas || [])[0] || null);

  const ICON = {
    pin: '<svg class="ico" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    cal: '<svg class="ico" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M3 9h18M8 2.5v4M16 2.5v4"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>',
    cite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21v-5a4 4 0 0 1 4-4h0"/><path d="M3 12V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7"/><path d="M21 21v-5a4 4 0 0 0-4-4h0"/><path d="M13 12V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/></svg>',
    cert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
  };

  /* ---------- area glyphs — one drawn mark per research thread ---------- */
  const GLYPH = {
    /* a distribution's bars: entropy, information content */
    entropy: '<path d="M3.5 20.3h17"/><path d="M6.2 20.3V8.4M10.1 20.3V4.6M14 20.3v-8.1M17.9 20.3v-4.4"/>',
    /* a raw nanopore current trace */
    squiggle: '<path d="M2 12h2.1l1.3-5.4 1.6 9.6 1.5-6.7 1.4 4.5 1.5-2.7 1.6 5.7 1.4-4.3 1.5 2.3H22"/>',
    /* a shield holding noise: differential privacy */
    shield: '<path d="M12 2.8 19 5.6v5.6c0 4.3-2.9 7.8-7 8.6-4.1-.8-7-4.3-7-8.6V5.6L12 2.8Z"/><circle cx="9.7" cy="10.5" r="1" fill="currentColor" stroke="none"/><circle cx="13.5" cy="9.1" r="1" fill="currentColor" stroke="none"/><circle cx="12.3" cy="13.7" r="1" fill="currentColor" stroke="none"/>',
    /* an utterance carrying a letter: language.
       (A syntax tree was the first choice, but at 23px three branches over
       three leaf bars collapse into a warning triangle.) */
    glyph: '<path d="M6.4 4h11.2a2.6 2.6 0 0 1 2.6 2.6v6.8a2.6 2.6 0 0 1-2.6 2.6h-7.4l-4 3.6V16H6.4a2.6 2.6 0 0 1-2.6-2.6V6.6A2.6 2.6 0 0 1 6.4 4Z"/><path d="M9 13.1 11.8 7l2.8 6.1"/><path d="M9.9 11.3h3.8"/>',
    /* a cluster of cells: morphogenesis */
    cells: '<circle cx="9.1" cy="9.4" r="4.1"/><circle cx="15.1" cy="11" r="4.1"/><circle cx="10.9" cy="15.7" r="4.1"/>',
    /* the double helix: genomics */
    helix: '<path d="M8 3.2c0 4.6 8 4.6 8 8.8s-8 4.2-8 8.8"/><path d="M16 3.2c0 4.6-8 4.6-8 8.8s8 4.2 8 8.8"/><path d="M9.6 7h4.8M9.6 17h4.8"/>',
  };
  function glyphSvg(name) {
    const body = GLYPH[name] || GLYPH.entropy;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
           'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }
  /* an icon tile carrying the area's hue; `area` may be an id or an area object */
  function iconTile(area, small) {
    const a = typeof area === "string" ? areaById(area) : area;
    if (!a) return "";
    return `<span class="ico-tile${small ? " sm" : ""}" style="--ac:${areaColorVar(a.id)}" aria-hidden="true">${glyphSvg(a.icon)}</span>`;
  }

  /* canonical destination (page#anchor) + short label per node */
  function dest(type, id) {
    switch (type) {
      case "area":    return { href: "research.html#area-" + id, label: (areaById(id) || {}).label };
      case "project": return { href: "projects.html#" + id, label: (projById(id) || {}).title };
      case "paper":   return { href: "publications.html#pub-" + id, label: (paperById(id) || {}).title };
      case "poster":  return { href: "publications.html#poster-" + id, label: (presById(id) || {}).conf };
    }
    return { href: "#", label: "" };
  }
  function shortLabel(type, id) {
    if (type === "area") return (areaById(id) || {}).label || id;
    if (type === "project") return trunc((projById(id) || {}).title || id, 30);
    if (type === "paper") { const p = paperById(id) || {}; return (p.venue || "") + " ’" + String(p.year).slice(2); }
    if (type === "poster") return (presById(id) || {}).conf || id;
    return id;
  }
  const trunc = (s, n) => (s && s.length > n ? s.slice(0, n - 1).trim() + "…" : s);

  function chip(type, id) {
    const d = dest(type, id);
    const a = document.createElement("a");
    a.className = "xlink is-" + type;
    a.href = d.href;
    a.textContent = shortLabel(type, id);
    if (type === "area") a.style.setProperty("--xc", areaColorVar(id));
    return a;
  }
  /* a uniform "action" sub-button: icon + label, optionally external */
  function actLink(cls, href, label, icon, ext) {
    const a = document.createElement("a");
    a.className = "xlink is-action " + cls;
    a.href = href;
    if (ext) { a.target = "_blank"; a.rel = "noopener"; }
    a.innerHTML = (icon || "") + "<span>" + label + "</span>";
    return a;
  }
  function xlinkRow(label, chips) {
    if (!chips.length) return null;
    const row = document.createElement("div");
    row.className = "xlinks";
    if (label) {
      const l = document.createElement("span");
      l.className = "xlinks-label"; l.textContent = label;
      row.appendChild(l);
    }
    chips.forEach((c) => row.appendChild(c));
    return row;
  }
  /* whole-card click target */
  function addCardLink(card, href, label) {
    if (!href) return;
    card.classList.add("has-link");
    const a = document.createElement("a");
    a.className = "card-link"; a.href = href;
    if (/^https?:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; }
    a.setAttribute("aria-label", label);
    a.textContent = "Open";
    card.appendChild(a);
  }

  /* ============================================================
     RENDERERS
     ============================================================ */
  function renderStats(el) {
    const activeCount = D.projects.filter((p) => p.status === "active").length;
    const items = [
      { key: "total",  n: fmt(CITES.total),  l: "Citations", live: true },
      { key: "hIndex", n: fmt(CITES.hIndex), l: "h-index", live: true },
      { key: null,     n: String(D.papers.length), l: "Publications" },
      { key: null,     n: String(activeCount), l: "Active projects" },
    ];
    el.innerHTML = items.map((s) =>
      `<div class="stat reveal${s.live ? " is-live" : ""}"><div class="n"${s.key ? ` data-metric="${s.key}"` : ""}>${s.n}</div><div class="l">${s.l}</div></div>`
    ).join("");
  }

  /* ---- CURRENT WORK — the featured cards on the home page ---- */
  function renderFeaturedWork(el) {
    el.innerHTML = "";
    const featured = D.projects.filter((p) => p.featured && p.status === "active");
    featured.forEach((p, i) => {
      const ar = primaryArea(p);
      const card = document.createElement("article");
      card.className = "work-card reveal";
      card.style.setProperty("--ac", areaColorVar(ar));
      card.innerHTML =
        `<span class="wk-index" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
         <div class="wk-head">${iconTile(ar)}<h3>${p.title}</h3></div>
         ${p.stage ? `<span class="stage">${p.stage}</span>` : ""}
         <p>${p.summary}</p>
         <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>`;

      const chips = (p.areas || []).map((a) => chip("area", a))
        .concat((p.presentations || []).map((id) => chip("poster", id)));
      const row = xlinkRow("", chips);
      if (row) card.appendChild(row);

      addCardLink(card, "projects.html#" + p.id, "Open — " + p.title);
      el.appendChild(card);
    });
  }

  /* ---- CONFERENCE RECORD — archive timeline, newest season first ---- */
  function renderConfRecord(el, opts) {
    opts = opts || {};
    el.innerHTML = "";
    D.presentations.forEach((po) => {
      const isTalk = String(po.kind || "").toLowerCase() === "talk";
      const notAttended = po.note && /not attend|did not attend/i.test(po.note);
      const item = document.createElement("li");
      item.className = "conf-item reveal" + (isTalk ? " is-talk" : "") + (notAttended ? " is-muted" : "");
      if (opts.withId) item.id = "poster-" + po.id;

      let statusTag = "";
      if (po.status === "presented") statusTag = `<span class="conf-tag status-presented">Presented</span>`;
      else if (po.note) statusTag = `<span class="conf-tag status-skip">${po.note}</span>`;
      else if (po.status === "accepted") statusTag = `<span class="conf-tag status-accepted">Accepted</span>`;

      const titleHtml = po.title
        ? `<p class="conf-title"><span class="q">“</span>${po.title}<span class="q">”</span></p>` : "";

      item.innerHTML =
        `<div class="conf-top">
           <span class="conf-name">${po.conf}</span>
           <span class="conf-tag kind">${po.kind || "Poster"}</span>
           ${statusTag}
         </div>
         <p class="conf-full">${po.full}</p>
         ${titleHtml}
         <div class="conf-meta">
           <span>${ICON.pin} ${po.where}</span>
           <span>${ICON.cal} ${po.when}</span>
         </div>`;

      const chips = [];
      if (po.project) chips.push(chip("project", po.project));
      if (po.cert) chips.push(actLink("act-cert", po.cert, "Certificate", ICON.cert, true));
      const row = xlinkRow("", chips);
      if (row) item.appendChild(row);

      if (po.url) addCardLink(item, po.url, "Open conference page — " + po.conf);
      el.appendChild(item);
    });
  }

  function renderProjects(activeEl, pastEl) {
    const make = (p) => {
      const ar = primaryArea(p);
      const card = document.createElement("article");
      card.className = "project reveal";
      card.id = p.id;
      card.style.setProperty("--ac", areaColorVar(ar));

      const badges = (p.stage ? `<span class="stage">${p.stage}</span>` : "") +
        (p.status === "active" ? '<span class="status active">Active</span>'
                               : `<span class="status">${p.years}</span>`);
      card.innerHTML =
        `<header>
           <div class="pj-id">${iconTile(ar, true)}<h3>${p.title}</h3></div>
           <div class="pj-badges">${badges}</div>
         </header>
         <p>${p.summary}</p>
         <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>`;

      const chips = []
        .concat((p.areas || []).map((a) => chip("area", a)))
        .concat((p.papers || []).map((id) => chip("paper", id)))
        .concat((p.presentations || []).map((id) => chip("poster", id)));
      const row = xlinkRow("Linked", chips);
      if (row) card.appendChild(row);

      /* the whole card opens the most specific thing it has */
      let d = "";
      const fp = (p.papers || []).map(paperById).find(Boolean);
      if (fp && fp.doi) d = fp.doi;
      if (!d) { const pr = (p.presentations || []).map(presById).find(Boolean); if (pr) d = pr.url; }
      if (!d && ar) d = "research.html#area-" + ar;
      addCardLink(card, d, "Open — " + p.title);
      return card;
    };
    if (activeEl) { activeEl.innerHTML = ""; D.projects.filter((p) => p.status === "active").forEach((p) => activeEl.appendChild(make(p))); }
    if (pastEl)   { pastEl.innerHTML = "";   D.projects.filter((p) => p.status === "past").forEach((p) => pastEl.appendChild(make(p))); }
  }

  function renderPubs(el) {
    el.innerHTML = "";
    D.papers.forEach((p) => {
      const li = document.createElement("li");
      li.id = "pub-" + p.id;

      const body = document.createElement("div");
      body.className = "pub-body";
      body.innerHTML = `${p.authors} <span class="p-title">${p.title}</span> <span class="venue">${p.venue}</span> ${p.detail}`;
      li.appendChild(body);

      const acts = document.createElement("div");
      acts.className = "xlinks actions";
      if (p.doi) acts.appendChild(actLink("act-doi", p.doi, "DOI", ICON.link, true));
      const slot = document.createElement("span");
      slot.className = "cite-slot"; slot.dataset.paper = p.id;
      acts.appendChild(slot);
      if (p.project) acts.appendChild(chip("project", p.project));
      else if (p.area) acts.appendChild(chip("area", p.area));
      li.appendChild(acts);

      const d = p.doi || (p.project ? "projects.html#" + p.project : (p.area ? "research.html#area-" + p.area : ""));
      if (d) {
        li.classList.add("clickable");
        addCardLink(li, d, "Open — " + p.title + (p.doi ? " (DOI)" : ""));
      }
      el.appendChild(li);
    });
    patchPubCites();
  }

  function renderAreas(el) {
    el.innerHTML = "";
    D.areas.forEach((a) => {
      const card = document.createElement("article");
      card.className = "area-card reveal";
      card.id = "area-" + a.id;
      card.style.setProperty("--ac", areaColorVar(a.id));
      card.innerHTML =
        `<div class="ac-head">${iconTile(a)}<h2>${a.label}</h2></div>
         <p class="ac-blurb">${a.blurb}</p>`;
      const projs = D.projects.filter((p) => (p.areas || []).includes(a.id));
      const papers = D.papers.filter((p) => p.area === a.id || (p.project && projs.some((pr) => pr.id === p.project)));
      const chips = []
        .concat(projs.map((p) => chip("project", p.id)))
        .concat(papers.map((p) => chip("paper", p.id)));
      const row = xlinkRow("Work", chips);
      if (row) card.appendChild(row);
      el.appendChild(card);
    });
  }

  function renderTalks(el) {
    el.innerHTML = D.presentations.map((po) => {
      const kind = po.kind || "Poster";
      const isTalk = kind.toLowerCase() === "talk";
      const topic = po.title ? `“${po.title}”` : po.full;
      const state = po.status === "presented" ? "presented" : (po.note ? po.note.toLowerCase() : "accepted");
      return `<li${isTalk ? ' class="is-talk"' : ""}><span class="tk-conf">${po.conf} <span class="tk-kind${isTalk ? " talk" : ""}">${kind}</span></span>` +
             `<span class="tk-topic">${topic}</span>` +
             `<span class="tk-where">${po.where} · ${po.when} · ${state}</span></li>`;
    }).join("");
  }

  /* ============================================================
     LIVE CITATIONS — citations.json (auto-refreshed from Scholar)
     ============================================================ */
  function patchMetrics() {
    document.querySelectorAll('[data-metric="total"]').forEach((e) => (e.innerHTML = fmt(CITES.total)));
    document.querySelectorAll('[data-metric="hIndex"]').forEach((e) => (e.textContent = fmt(CITES.hIndex)));
  }
  function patchPubCites() {
    const per = CITES.perPaper || {};
    document.querySelectorAll(".cite-slot").forEach((slot) => {
      const c = per[slot.dataset.paper];
      slot.innerHTML = (typeof c === "number" && c > 0)
        ? `<a class="xlink is-action act-cite" href="${scholarUrl()}" target="_blank" rel="noopener" title="Citations (Google Scholar)">${ICON.cite}<span>Cited by <b>${c}</b></span></a>`
        : "";
    });
  }
  function renderCiteNote() {
    document.querySelectorAll(".cite-note").forEach((el) => {
      const up = CITES.updated ? ` · last synced ${CITES.updated}` : "";
      const h = (typeof CITES.hIndex === "number") ? ` · h-index ${CITES.hIndex}` : "";
      const i10 = (typeof CITES.i10Index === "number") ? ` · i10 ${CITES.i10Index}` : "";
      el.innerHTML =
        `<span class="sync" aria-hidden="true">↻</span> Citation metrics update automatically from ` +
        `<a href="${scholarUrl()}" target="_blank" rel="noopener">Google Scholar</a>${h}${i10}${up}.`;
    });
  }
  function applyCites() { patchMetrics(); patchPubCites(); renderCiteNote(); }

  function loadCitations() {
    // 1) instant: last good value cached locally
    try {
      const cached = JSON.parse(localStorage.getItem("cites") || "null");
      if (cached && typeof cached.total === "number") CITES = Object.assign({}, CITES, cached);
    } catch (e) { /* ignore */ }
    applyCites();
    // 2) live: same-origin citations.json (cache-busted daily)
    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    fetch("citations.json?d=" + stamp, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => {
        if (c && typeof c.total === "number") {
          CITES = Object.assign({}, CITES, c);
          try { localStorage.setItem("cites", JSON.stringify(c)); } catch (e) { /* ignore */ }
          applyCites();
        }
      })
      .catch(() => { /* offline / file missing → keep fallback */ });
  }

  /* ============================================================
     HERO ART — a generative squiggle / entropy field
     ------------------------------------------------------------
     Three layers over a fixed 1200x520 viewBox:
       · two smooth "information density" waves (sine sums), and
       · a synthetic nanopore squiggle: piecewise dwell levels
         with noise, scrolling right-to-left.
     The squiggle is generated once over a period P and drawn
     twice side by side, so translating by 0..P loops seamlessly.
     Everything is periodic in the viewBox width, deterministic
     (fixed seed → same art every load), and paused whenever the
     hero is off-screen or the visitor prefers reduced motion.
     ============================================================ */
  function heroArt(svg) {
    const W = 1200, H = 520, P = 2400;   // viewBox, and the squiggle's period
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");

    // deterministic PRNG — the art is identical on every visit
    let seed = 20260921;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

    const mk = (tag, attrs) => {
      const e = document.createElementNS(SVGNS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      return e;
    };

    /* ---- layer 1 & 3: smooth waves, recomputed per frame ---- */
    const waves = [
      { y: 150, amp: 26, k: [1, 2, 3], spd: 0.00022, w: 1.4, stroke: "var(--art-line)",   op: 0.55 },
      { y: 300, amp: 40, k: [1, 3, 5], spd: -0.00015, w: 1.8, stroke: "var(--art-line-2)", op: 0.5 },
    ];
    waves.forEach((wv) => {
      // three harmonics with random phases, all periodic over W
      wv.ph = wv.k.map(() => rnd() * Math.PI * 2);
      wv.el = mk("path", { class: "art-trace", stroke: wv.stroke, "stroke-width": wv.w, opacity: wv.op });
      svg.appendChild(wv.el);
    });
    function waveD(wv, t) {
      let d = "";
      for (let x = 0; x <= W; x += 12) {
        let y = wv.y;
        wv.k.forEach((k, i) => {
          y += (wv.amp / (i + 1)) * Math.sin((2 * Math.PI * k * x) / W + wv.ph[i] + t * wv.spd * (i + 1) * 1000);
        });
        d += (x === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
      }
      return d;
    }

    /* ---- layer 2: the squiggle — dwell levels + within-level noise ---- */
    function squiggleD(x0) {
      let d = "", x = x0, lvl = 0.5;
      while (x < x0 + P) {
        // a new pore level: a random walk, kept inside [0.1, 0.9].
        // Small steps and short dwells on purpose — with tall steps and long
        // holds the trace stops reading as current and starts reading as a
        // city skyline.
        lvl = Math.min(0.9, Math.max(0.1, lvl + (rnd() - 0.5) * 0.34));
        const dwell = 5 + rnd() * 12;                 // translocation dwell time
        const yBase = 424 - lvl * 108;
        // step into the new level, then hold it with a little sensor noise
        d += (d ? "L" : "M") + x.toFixed(1) + " " + yBase.toFixed(1);
        const steps = Math.max(2, Math.round(dwell / 3));
        for (let s = 1; s <= steps; s++) {
          const y = yBase + (rnd() - 0.5) * 4.5;
          d += "L" + (x + (dwell * s) / steps).toFixed(1) + " " + y.toFixed(1);
        }
        x += dwell;
      }
      return d;
    }
    const sqGroup = mk("g", {});
    const sqPath = squiggleD(0);
    // drawn twice, offset by exactly one period → a seamless loop
    [0, P].forEach((dx) => {
      const g = mk("g", { transform: `translate(${dx},0)` });
      g.appendChild(mk("path", { class: "art-trace", d: sqPath, stroke: "var(--art-line)", "stroke-width": 1.2, opacity: 0.45 }));
      sqGroup.appendChild(g);
    });
    svg.appendChild(sqGroup);

    /* ---- sampled points along the squiggle, as a faint constellation ---- */
    const dots = mk("g", { opacity: 0.55 });
    for (let i = 0; i < 26; i++) {
      dots.appendChild(mk("circle", {
        class: "art-dot", cx: (rnd() * W).toFixed(0), cy: (60 + rnd() * 300).toFixed(0), r: (1 + rnd() * 1.8).toFixed(1),
      }));
    }
    svg.appendChild(dots);

    /* ---- animation: ~30fps, paused when off-screen ---- */
    function draw(t) { waves.forEach((wv) => wv.el.setAttribute("d", waveD(wv, t))); }
    draw(0);

    if (reduceMotion) { sqGroup.setAttribute("transform", "translate(0,0)"); return; }

    let raf = null, last = 0, running = false;
    const start = performance.now();
    function loop(now) {
      if (!running) { raf = null; return; }
      if (now - last > 33) {                    // cap at ~30fps — this is background art
        last = now;
        const t = now - start;
        draw(t);
        // scroll one period every 60s, then wrap invisibly
        const off = -((t * 0.04) % P);
        sqGroup.setAttribute("transform", `translate(${off.toFixed(1)},0)`);
      }
      raf = requestAnimationFrame(loop);
    }
    function setRunning(on) {
      if (on === running) return;
      running = on;
      if (on && !raf) raf = requestAnimationFrame(loop);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => setRunning(es[0].isIntersecting), { threshold: 0 }).observe(svg);
    } else setRunning(true);
    document.addEventListener("visibilitychange", () => setRunning(!document.hidden));
  }

  /* ============================================================
     RESEARCH MAP — lightweight force-directed graph (SVG)
     ============================================================ */
  function buildGraph() {
    const nodes = [];
    const push = (type, id, label, r) => nodes.push({ type, id, label, r, x: 0, y: 0, vx: 0, vy: 0 });
    D.areas.forEach((a) => push("area", a.id, a.short || a.label, 15));
    D.projects.forEach((p) => push("project", p.id, trunc(p.title, 24), 9));
    D.papers.forEach((p) => push("paper", p.id, shortLabel("paper", p.id), 6));

    const index = {};
    nodes.forEach((n, i) => (index[n.type + ":" + n.id] = i));
    const edges = [];
    const addEdge = (aKey, bKey, len) => {
      const a = index[aKey], b = index[bKey];
      if (a == null || b == null) return;
      if (edges.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))) return;
      edges.push({ a, b, len });
    };
    D.projects.forEach((p) => {
      (p.areas || []).forEach((a) => addEdge("project:" + p.id, "area:" + a, 132));
      (p.papers || []).forEach((id) => addEdge("project:" + p.id, "paper:" + id, 74));
    });
    D.papers.forEach((p) => {
      if (p.project) addEdge("project:" + p.project, "paper:" + p.id, 74);
      if (p.area) addEdge("area:" + p.area, "paper:" + p.id, 108);
    });
    return { nodes, edges, index };
  }

  function initGraph(svg) {
    const { nodes, edges } = buildGraph();

    const neighborsOf = (ni) => {
      const ns = new Set([ni]); const es = new Set();
      edges.forEach((e, i) => { if (e.a === ni || e.b === ni) { es.add(i); ns.add(e.a); ns.add(e.b); } });
      return { ns, es };
    };

    let W = svg.clientWidth || 800, H = svg.clientHeight || 540;
    const mass = (n) => (n.type === "area" ? 3.4 : n.type === "project" ? 1.6 : 1);
    /* Repulsion weight, separate from mass. Area hubs carry a permanent text
       label, so they need a wider berth than their radius suggests or the
       labels collide in the middle of the map. */
    const rep = (n) => (n.type === "area" ? 2.6 : n.type === "project" ? 1 : 0.75);

    const cx = () => W / 2, cy = () => H / 2;
    function seed() {
      const areas = nodes.filter((n) => n.type === "area");
      areas.forEach((n, i) => {
        const t = (i / areas.length) * Math.PI * 2;
        n.x = cx() + Math.cos(t) * Math.min(W, H) * 0.22;
        n.y = cy() + Math.sin(t) * Math.min(W, H) * 0.22;
      });
      nodes.filter((n) => n.type !== "area").forEach((n, i) => {
        const t = (i / nodes.length) * Math.PI * 2 * 3.3;
        n.x = cx() + Math.cos(t) * Math.min(W, H) * (0.30 + 0.12 * (i % 3));
        n.y = cy() + Math.sin(t) * Math.min(W, H) * (0.30 + 0.12 * (i % 3));
      });
    }
    seed();

    const gRoot = document.createElementNS(SVGNS, "g");
    gRoot.setAttribute("class", "graph");
    const gEdges = document.createElementNS(SVGNS, "g");
    const gNodes = document.createElementNS(SVGNS, "g");
    gRoot.appendChild(gEdges); gRoot.appendChild(gNodes);
    svg.appendChild(gRoot);

    const edgeEls = edges.map(() => {
      const l = document.createElementNS(SVGNS, "line");
      l.setAttribute("class", "graph-edge");
      gEdges.appendChild(l);
      return l;
    });
    const nodeEls = nodes.map((n) => {
      const g = document.createElementNS(SVGNS, "g");
      // area nodes carry their own thread colour (see .a-<id> rules in styles.css)
      g.setAttribute("class", "graph-node " + n.type + (n.type === "area" ? " a-" + n.id : ""));
      g.dataset.i = nodes.indexOf(n);
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", n.type + ": " + n.label);
      if (n.type === "area") g.style.color = areaColorVar(n.id);
      // a soft ring that blooms on hover
      const halo = document.createElementNS(SVGNS, "circle");
      halo.setAttribute("class", "halo");
      halo.setAttribute("r", n.r + 7);
      halo.setAttribute("stroke-width", "6");
      const c = document.createElementNS(SVGNS, "circle");
      c.setAttribute("r", n.r);
      const t = document.createElementNS(SVGNS, "text");
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("dy", n.r + 12);
      t.textContent = n.label;
      g.appendChild(halo); g.appendChild(c); g.appendChild(t);
      gNodes.appendChild(g);
      return g;
    });

    function paint() {
      edges.forEach((e, i) => {
        const a = nodes[e.a], b = nodes[e.b];
        edgeEls[i].setAttribute("x1", a.x); edgeEls[i].setAttribute("y1", a.y);
        edgeEls[i].setAttribute("x2", b.x); edgeEls[i].setAttribute("y2", b.y);
      });
      nodes.forEach((n, i) => nodeEls[i].setAttribute("transform", `translate(${n.x},${n.y})`));
    }

    let alpha = 1, raf = null, dragging = null;
    function step() {
      const REP = 3800, KS = 0.05, KC = 0.009;
      for (const n of nodes) { n.fx = 0; n.fy = 0; }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          let dx = a.x - b.x, dy = a.y - b.y;
          let d2 = dx * dx + dy * dy; if (d2 < 0.01) { dx = Math.random(); dy = Math.random(); d2 = 1; }
          const d = Math.sqrt(d2); const f = (REP * rep(a) * rep(b)) / d2;
          const ux = dx / d, uy = dy / d;
          a.fx += ux * f; a.fy += uy * f; b.fx -= ux * f; b.fy -= uy * f;
        }
      }
      for (const e of edges) {
        const a = nodes[e.a], b = nodes[e.b];
        let dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const f = (d - e.len) * KS; const ux = dx / d, uy = dy / d;
        a.fx += ux * f; a.fy += uy * f; b.fx -= ux * f; b.fy -= uy * f;
      }
      /* The map is much wider than it is tall, so pull weakly on x and
         firmly on y — otherwise the graph balls up in the middle and
         leaves the left and right thirds empty. */
      for (const n of nodes) { n.fx += (cx() - n.x) * KC * 0.5; n.fy += (cy() - n.y) * KC * 1.5; }

      const pad = 26;
      for (const n of nodes) {
        if (dragging === n) continue;
        const m = mass(n);
        n.vx = (n.vx + n.fx / m) * 0.82;
        n.vy = (n.vy + n.fy / m) * 0.82;
        n.vx = Math.max(-30, Math.min(30, n.vx));
        n.vy = Math.max(-30, Math.min(30, n.vy));
        n.x += n.vx * alpha; n.y += n.vy * alpha;
        n.x = Math.max(pad + n.r, Math.min(W - pad - n.r, n.x));
        n.y = Math.max(pad + n.r, Math.min(H - pad - n.r * 2, n.y));
      }
    }
    function loop() {
      step(); paint();
      alpha *= 0.985;
      if (alpha > 0.02 || dragging) raf = requestAnimationFrame(loop);
      else raf = null;
    }
    function kick(a) { alpha = Math.max(alpha, a || 0.5); if (!raf) raf = requestAnimationFrame(loop); }

    if (reduceMotion) { for (let k = 0; k < 320; k++) step(); paint(); }
    else loop();

    const panel = document.getElementById("graph-panel");
    function highlight(ni) {
      const { ns, es } = neighborsOf(ni);
      gRoot.classList.add("dimmed");
      nodeEls.forEach((el, i) => el.classList.toggle("lit", ns.has(i)));
      edgeEls.forEach((el, i) => el.classList.toggle("lit", es.has(i)));
    }
    function clearHi() {
      gRoot.classList.remove("dimmed");
      nodeEls.forEach((el) => el.classList.remove("lit"));
      edgeEls.forEach((el) => el.classList.remove("lit"));
    }
    function showPanel(n) {
      if (!panel) return;
      const colorVar = n.type === "area" ? areaColorVar(n.id)
        : { project: "var(--node-project)", paper: "var(--node-paper)", poster: "var(--node-poster)" }[n.type];
      let title, blurb;
      if (n.type === "area") { const a = areaById(n.id); title = a.label; blurb = a.blurb; }
      else if (n.type === "project") { const p = projById(n.id); title = p.title; blurb = trunc(p.summary, 150); }
      else if (n.type === "paper") { const p = paperById(n.id); title = p.title; blurb = p.venue + ", " + p.year; }
      else { const p = presById(n.id) || {}; title = p.conf; blurb = p.full; }
      const d = dest(n.type, n.id);
      panel.style.setProperty("--gp-c", colorVar);
      panel.innerHTML =
        `<button class="gp-close" aria-label="Close">×</button>
         <div class="gp-type">${n.type}</div>
         <div class="gp-title">${title}</div>
         <p class="gp-blurb">${blurb}</p>
         <a class="gp-go" href="${d.href}">Explore →</a>`;
      panel.classList.add("show");
      panel.querySelector(".gp-close").onclick = (ev) => { ev.stopPropagation(); panel.classList.remove("show"); clearHi(); };
    }

    let down = null, moved = false;
    function svgPoint(ev) {
      const r = svg.getBoundingClientRect();
      const cxp = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      const cyp = (ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top;
      return { x: cxp * (W / r.width), y: cyp * (H / r.height) };
    }
    nodeEls.forEach((el, i) => {
      el.addEventListener("mouseenter", () => { if (!down) highlight(i); });
      el.addEventListener("focus", () => { if (!down) highlight(i); });
      el.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
          ev.preventDefault(); highlight(i); showPanel(nodes[i]);
        }
      });
      el.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        down = i; moved = false; dragging = nodes[i];
        const p = svgPoint(ev); dragging._ox = p.x - nodes[i].x; dragging._oy = p.y - nodes[i].y;
        el.setPointerCapture && el.setPointerCapture(ev.pointerId);
        kick(0.35);
      });
    });
    let panelHover = false;
    svg.addEventListener("mouseleave", () => { if (!down && !panelHover) clearHi(); });
    if (panel) { panel.addEventListener("mouseenter", () => (panelHover = true)); panel.addEventListener("mouseleave", () => (panelHover = false)); }

    svg.addEventListener("pointermove", (ev) => {
      if (dragging) {
        const p = svgPoint(ev); moved = true;
        dragging.x = p.x - dragging._ox; dragging.y = p.y - dragging._oy;
        dragging.vx = 0; dragging.vy = 0;
        kick(0.3); paint();
      }
    });
    function endDrag() {
      if (down != null) {
        if (!moved) { highlight(down); showPanel(nodes[down]); }
        kick(0.5);
      }
      down = null; dragging = null;
    }
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);

    function resize() {
      const r = svg.getBoundingClientRect();
      W = r.width; H = r.height;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      kick(0.4);
    }
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    resize();
  }

  /* ============================================================
     SHARED: mobile nav, reveal-on-scroll, hash flash, year
     ============================================================ */
  function setupNav() {
    const header = document.querySelector(".site-header");
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("site-nav");
    if (!header || !toggle || !nav) return;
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
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 720) close(); });
  }

  function setupReveal() {
    const els = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-visible")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach((e) => io.observe(e));
  }
  function hashFlash() {
    if (!location.hash) return;
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    setTimeout(() => {
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      el.classList.add("flash");
      setTimeout(() => el.classList.remove("flash"), 2000);
    }, 120);
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    const $ = (id) => document.getElementById(id);
    setupNav();
    if ($("stats")) renderStats($("stats"));
    if ($("work-featured")) renderFeaturedWork($("work-featured"));
    if ($("conf-record")) renderConfRecord($("conf-record"), { withId: true });
    if ($("projects-active") || $("projects-past")) renderProjects($("projects-active"), $("projects-past"));
    if ($("pubs")) renderPubs($("pubs"));
    if ($("area-grid")) renderAreas($("area-grid"));
    if ($("talks")) renderTalks($("talks"));

    loadCitations();
    setupReveal();
    if ($("hero-art")) heroArt($("hero-art"));
    if ($("graph")) initGraph($("graph"));
    hashFlash();
    const y = $("year"); if (y) y.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
