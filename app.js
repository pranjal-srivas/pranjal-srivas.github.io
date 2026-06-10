/* ==========================================================
   app.js — renders every page from SITE (data.js) and draws
   the interactive research map. Vanilla JS, no build step.
   ========================================================== */
(function () {
  "use strict";
  const D = window.SITE;
  if (!D) return;
  const SVGNS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- lookups ---------- */
  const areaById   = (id) => D.areas.find((a) => a.id === id);
  const projById   = (id) => D.projects.find((p) => p.id === id);
  const paperById  = (id) => D.papers.find((p) => p.id === id);
  const posterById = (id) => D.posters.find((p) => p.id === id);

  const ICON = {
    pin: '<svg class="ico" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    cal: '<svg class="ico" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M3 9h18M8 2.5v4M16 2.5v4"/></svg>',
  };

  /* canonical destination (page#anchor) + short label per node */
  function dest(type, id) {
    switch (type) {
      case "area":    return { href: "research.html#area-" + id, label: (areaById(id) || {}).label };
      case "project": return { href: "projects.html#" + id, label: (projById(id) || {}).title };
      case "paper":   return { href: "publications.html#pub-" + id, label: (paperById(id) || {}).title };
      case "poster":  return { href: "publications.html#poster-" + id, label: (posterById(id) || {}).conf };
    }
    return { href: "#", label: "" };
  }
  function shortLabel(type, id) {
    if (type === "area") return (areaById(id) || {}).label || id;
    if (type === "project") return trunc((projById(id) || {}).title || id, 30);
    if (type === "paper") { const p = paperById(id) || {}; return (p.venue || "") + " ’" + String(p.year).slice(2); }
    if (type === "poster") return (posterById(id) || {}).conf || id;
    return id;
  }
  const trunc = (s, n) => (s && s.length > n ? s.slice(0, n - 1).trim() + "…" : s);

  function chip(type, id) {
    const d = dest(type, id);
    const a = document.createElement("a");
    a.className = "xlink is-" + type;
    a.href = d.href;
    a.textContent = shortLabel(type, id);
    return a;
  }
  function extChip(href, text) {
    const a = document.createElement("a");
    a.className = "xlink";
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    a.textContent = text;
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

  /* ============================================================
     RENDERERS
     ============================================================ */
  function renderStats(el) {
    const items = [
      { n: String(D.papers.length), l: "Publications" },
      { n: "139<span class='accent'>+</span>", l: "Citations" },
      { n: String(D.posters.length), l: "2026 posters" },
      { n: String(D.areas.length), l: "Research areas" },
    ];
    el.innerHTML = items.map((s) =>
      `<div class="stat reveal"><div class="n">${s.n}</div><div class="l">${s.l}</div></div>`
    ).join("");
  }

  function renderPosters(el, opts) {
    opts = opts || {};
    el.innerHTML = "";
    D.posters.forEach((po) => {
      const card = document.createElement("article");
      card.className = "poster reveal";
      if (opts.withId) card.id = "poster-" + po.id;
      card.innerHTML =
        `<div class="poster-top">
           <span class="poster-conf">${po.conf}</span>
           <span class="poster-tag">Poster</span>
         </div>
         <p class="poster-full">${po.full}</p>
         <div class="poster-meta">
           <span>${ICON.pin} ${po.where}</span>
           <span>${ICON.cal} ${po.when}</span>
         </div>`;
      card.appendChild(xlinkRow("", [extChip(po.url, "Conference ↗")]));
      el.appendChild(card);
    });
  }

  function renderProjects(activeEl, pastEl) {
    const make = (p) => {
      const card = document.createElement("article");
      card.className = "project reveal";
      card.id = p.id;
      const badge = p.status === "active" ? '<span class="status active">Active</span>'
                                          : `<span class="status">${p.years}</span>`;
      card.innerHTML =
        `<header><h3>${p.title}</h3>${badge}</header>
         <p>${p.summary}</p>
         <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>`;
      const chips = []
        .concat((p.areas || []).map((a) => chip("area", a)))
        .concat((p.papers || []).map((id) => chip("paper", id)));
      const row = xlinkRow("Linked", chips);
      if (row) card.appendChild(row);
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
      const doi = p.doi ? ` <a class="doi" href="${p.doi}" target="_blank" rel="noopener">doi</a>` : "";
      li.innerHTML = `${p.authors} <span class="p-title">${p.title}</span> <span class="venue">${p.venue}</span> ${p.detail}${doi}`;
      const chips = [];
      if (p.project) chips.push(chip("project", p.project));
      else if (p.area) chips.push(chip("area", p.area));
      const row = xlinkRow("From", chips);
      if (row) li.appendChild(row);
      el.appendChild(li);
    });
  }

  function renderAreas(el) {
    el.innerHTML = "";
    D.areas.forEach((a) => {
      const card = document.createElement("article");
      card.className = "area-card reveal";
      card.id = "area-" + a.id;
      card.innerHTML =
        `<div class="ac-head"><span class="ac-dot" style="background:var(--node-area)"></span><h3>${a.label}</h3></div>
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
    el.innerHTML = D.posters.map((po) =>
      `<li><span class="tk-conf">${po.conf}</span><span class="tk-topic">${po.full}</span><span class="tk-where">${po.where} · ${po.when}</span></li>`
    ).join("");
  }

  /* ============================================================
     RESEARCH MAP — lightweight force-directed graph (SVG)
     ============================================================ */
  function buildGraph() {
    const nodes = [];
    const push = (type, id, label, r) => nodes.push({ type, id, label, r, x: 0, y: 0, vx: 0, vy: 0 });
    D.areas.forEach((a) => push("area", a.id, a.label, 15));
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
      (p.areas || []).forEach((a) => addEdge("project:" + p.id, "area:" + a, 96));
      (p.papers || []).forEach((id) => addEdge("project:" + p.id, "paper:" + id, 64));
    });
    D.papers.forEach((p) => {
      if (p.project) addEdge("project:" + p.project, "paper:" + p.id, 64);
      if (p.area) addEdge("area:" + p.area, "paper:" + p.id, 88);
    });
    return { nodes, edges, index };
  }

  function initGraph(svg) {
    const { nodes, edges } = buildGraph();

    // adjacency for hover highlighting
    const adj = nodes.map(() => new Set());
    edges.forEach((e, i) => { adj[e.a].add(i); adj[e.b].add(i); adj[e.a].add("n" + e.b); adj[e.b].add("n" + e.a); });
    const neighborsOf = (ni) => {
      const ns = new Set([ni]); const es = new Set();
      edges.forEach((e, i) => { if (e.a === ni || e.b === ni) { es.add(i); ns.add(e.a); ns.add(e.b); } });
      return { ns, es };
    };

    let W = svg.clientWidth || 800, H = svg.clientHeight || 540;
    const mass = (n) => (n.type === "area" ? 3.4 : n.type === "project" ? 1.6 : 1);

    // seed positions: areas on an inner ring, others scattered around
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

    /* ---- build SVG ---- */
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
      g.setAttribute("class", "graph-node " + n.type);
      g.dataset.i = nodes.indexOf(n);
      const c = document.createElementNS(SVGNS, "circle");
      c.setAttribute("r", n.r);
      const t = document.createElementNS(SVGNS, "text");
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("dy", n.r + 12);
      t.textContent = n.label;
      g.appendChild(c); g.appendChild(t);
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

    /* ---- force simulation ---- */
    let alpha = 1, raf = null, dragging = null;
    function step() {
      const REP = 2600, KS = 0.05, KC = 0.018;
      for (const n of nodes) { n.fx = 0; n.fy = 0; }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          let dx = a.x - b.x, dy = a.y - b.y;
          let d2 = dx * dx + dy * dy; if (d2 < 0.01) { dx = Math.random(); dy = Math.random(); d2 = 1; }
          const d = Math.sqrt(d2); const f = REP / d2;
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
      for (const n of nodes) { n.fx += (cx() - n.x) * KC; n.fy += (cy() - n.y) * KC; }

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

    /* ---- interaction: hover highlight + panel + drag ---- */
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
      const colorVar = { area: "--node-area", project: "--node-project", paper: "--node-paper", poster: "--node-poster" }[n.type];
      let title, blurb;
      if (n.type === "area") { const a = areaById(n.id); title = a.label; blurb = a.blurb; }
      else if (n.type === "project") { const p = projById(n.id); title = p.title; blurb = trunc(p.summary, 150); }
      else if (n.type === "paper") { const p = paperById(n.id); title = p.title; blurb = p.venue + ", " + p.year; }
      else { const p = posterById(n.id); title = p.conf; blurb = p.topic; }
      const d = dest(n.type, n.id);
      panel.style.setProperty("--gp-c", "var(" + colorVar + ")");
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
      el.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        down = i; moved = false; dragging = nodes[i];
        const p = svgPoint(ev); dragging._ox = p.x - nodes[i].x; dragging._oy = p.y - nodes[i].y;
        el.setPointerCapture && el.setPointerCapture(ev.pointerId);
        kick(0.35);
      });
    });
    svg.addEventListener("mouseleave", () => { if (!down && !panelHover) clearHi(); });
    let panelHover = false;
    if (panel) { panel.addEventListener("mouseenter", () => (panelHover = true)); panel.addEventListener("mouseleave", () => (panelHover = false)); }

    svg.addEventListener("pointermove", (ev) => {
      if (dragging) {
        const p = svgPoint(ev); moved = true;
        dragging.x = p.x - dragging._ox; dragging.y = p.y - dragging._oy;
        dragging.vx = 0; dragging.vy = 0;
        kick(0.3); paint();
      }
    });
    function endDrag(ev) {
      if (down != null) {
        if (!moved) { highlight(down); showPanel(nodes[down]); }
        kick(0.5);
      }
      down = null; dragging = null;
    }
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);

    /* ---- resize ---- */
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
     SHARED: reveal-on-scroll, hash flash, year
     ============================================================ */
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
    if ($("stats")) renderStats($("stats"));
    if ($("posters-home")) renderPosters($("posters-home"), { withId: false });
    if ($("posters-pub")) renderPosters($("posters-pub"), { withId: true });
    if ($("projects-active") || $("projects-past")) renderProjects($("projects-active"), $("projects-past"));
    if ($("pubs")) renderPubs($("pubs"));
    if ($("area-grid")) renderAreas($("area-grid"));
    if ($("talks")) renderTalks($("talks"));

    setupReveal();
    if ($("graph")) initGraph($("graph"));
    hashFlash();
    const y = $("year"); if (y) y.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
