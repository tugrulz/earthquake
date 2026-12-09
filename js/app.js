/* Deprem ve Nüfus — interactive map. Data baked by tools/build.py. */
(function () {
  "use strict";

  const W = 960, H = 470;
  const RECENT_YEARS = 10;

  const COLORS = {
    hazard: ["#fbe3c4", "#f6b97f", "#ec8a52", "#d1553a", "#9c2b25"],
    count: ["#fdf1d8", "#f9d79a", "#f2b45f", "#e08a3a", "#bd5d24", "#86391a"],
    pop: ["#eaf1f8", "#c6dbee", "#93bddf", "#5b98cb", "#2f6fae", "#174780"],
    exposure: ["#f2edf7", "#d9cde8", "#b9a0d2", "#9471b9", "#6c449c", "#461f74"],
    // Bivariate (rows = seismicity tercile 1..3, cols = population tercile 1..3)
    bi: [
      ["#e8e8e8", "#ace4e4", "#5ac8c8"],
      ["#dfb0d6", "#a5add3", "#5698b9"],
      ["#be64ac", "#8c62aa", "#3b4994"]
    ]
  };
  const BREAKS = {
    count: [5, 15, 30, 50, 80],
    pop: [250e3, 500e3, 1e6, 2e6, 5e6],
    exposure: [1e6, 2e6, 4e6, 8e6, 20e6]
  };
  const METRICS = ["hazard", "count", "pop", "exposure"];

  const state = {
    lang: "tr", view: "map", metric: "hazard", year: 2026, showQuakes: true,
    selected: null, sortKey: "exposure", sortDir: "descending", filter: ""
  };

  let provinces, byCode, features, quakes, meta;
  let svg, gRoot, gProv, gSel, gQuake, path, projection, zoom, currentK = 1;
  let playTimer = null;

  // ---------- helpers ----------
  const T = () => window.I18N[state.lang];
  const locale = () => (state.lang === "tr" ? "tr-TR" : "en-GB");
  const fmt = (v, d = 0) => v == null ? "—" : new Intl.NumberFormat(locale(), { maximumFractionDigits: d, minimumFractionDigits: d }).format(v);
  const fmtAuto = (v) => fmt(v, Number.isInteger(v) ? 0 : 1);
  const compact = (v) => new Intl.NumberFormat(locale(), { notation: "compact", maximumFractionDigits: 1 }).format(v);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const dateFmt = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Intl.DateTimeFormat(locale(), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
      .format(Date.UTC(y, m - 1, d));
  };

  function value(p, metric) {
    switch (metric) {
      case "hazard": return p.hazard_class;
      case "count": return p.n5;
      case "pop": return p.pop2025;
      case "exposure": return p.exposure;
    }
  }
  function threshIndex(v, breaks) { let i = 0; while (i < breaks.length && v >= breaks[i]) i++; return i; }
  function fillFor(p) {
    if (state.view === "bi") return COLORS.bi[p.bi_h - 1][p.bi_p - 1];
    const m = state.metric;
    if (m === "hazard") return COLORS.hazard[p.hazard_class - 1];
    return COLORS[m][threshIndex(value(p, m), BREAKS[m])];
  }
  const quakeR = (mag) => 2.6 * Math.pow(1.85, mag - 6);

  // ---------- i18n ----------
  function applyStatic() {
    const t = T();
    document.documentElement.lang = state.lang;
    document.title = t.title;
    document.querySelectorAll("[data-i18n]").forEach((el) => { const v = t[el.dataset.i18n]; if (typeof v === "string") el.textContent = v; });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t[el.dataset.i18nHtml]; });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t[el.dataset.i18nPh]; });
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
    document.getElementById("zoomIn").setAttribute("aria-label", t.zoomIn);
    document.getElementById("zoomOut").setAttribute("aria-label", t.zoomOut);
    document.getElementById("zoomReset").setAttribute("aria-label", t.zoomReset);
    document.getElementById("zoomReset").title = t.zoomReset;
    document.getElementById("themeBtn").setAttribute("aria-label", t.theme);
    document.getElementById("themeBtn").title = t.theme;
    document.getElementById("playBtn").setAttribute("aria-label", playTimer ? t.pause : t.play);
    document.getElementById("methodText").innerHTML = t.method(meta, fmt);
    buildMetricButtons();
  }

  function buildMetricButtons() {
    const seg = document.getElementById("metricSeg");
    seg.innerHTML = "";
    METRICS.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = T()["m_" + m];
      b.setAttribute("aria-pressed", String(state.metric === m));
      b.addEventListener("click", () => { state.metric = m; buildMetricButtons(); render(); });
      seg.appendChild(b);
    });
    document.getElementById("metricControls").hidden = state.view === "bi";
  }

  // ---------- map ----------
  function initMap(topo) {
    features = topojson.feature(topo, topo.objects.il).features;
    projection = d3.geoConicEqualArea().parallels([37, 41]).rotate([-35, 0]).center([0, 39])
      .fitExtent([[8, 8], [W - 8, H - 8]], { type: "FeatureCollection", features });
    path = d3.geoPath(projection);

    svg = d3.select("#map").attr("viewBox", `0 0 ${W} ${H}`);
    gRoot = svg.append("g");
    gProv = gRoot.append("g");
    gSel = gRoot.append("g");
    gQuake = gRoot.append("g");

    gProv.selectAll("path").data(features).join("path")
      .attr("class", "prov")
      .attr("d", path)
      .on("pointermove", (ev, f) => showTip(ev, provTip(byCode.get(f.properties.code))))
      .on("pointerleave", hideTip)
      .on("click", (ev, f) => select(f.properties.code));

    // Wheel zoom needs Ctrl/⌘ and one-finger drag pans only once zoomed in,
    // so the page still scrolls normally over the map on phones.
    zoom = d3.zoom().scaleExtent([1, 8]).translateExtent([[0, 0], [W, H]])
      .filter((ev) => ev.type === "wheel" ? (ev.ctrlKey || ev.metaKey)
        : ev.type.startsWith("touch") ? (ev.touches.length > 1 || currentK > 1.01) : !ev.button)
      .on("zoom", (ev) => {
        gRoot.attr("transform", ev.transform);
        currentK = ev.transform.k;
        svg.style("touch-action", currentK > 1.01 ? "none" : "pan-y");
        gQuake.selectAll("circle").attr("r", (q) => quakeR(q.mag) / Math.sqrt(currentK));
      });
    svg.call(zoom).on("dblclick.zoom", null);
    document.getElementById("zoomIn").onclick = () => svg.transition().duration(250).call(zoom.scaleBy, 1.6);
    document.getElementById("zoomOut").onclick = () => svg.transition().duration(250).call(zoom.scaleBy, 1 / 1.6);
    document.getElementById("zoomReset").onclick = () => svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
  }

  function provTip(p) {
    const t = T();
    let line;
    if (state.view === "bi") line = t.biName(t.lvl[p.bi_h - 1], t.lvl[p.bi_p - 1]);
    else if (state.metric === "hazard") line = `${t.m_hazard}: <b>${p.hazard_class}</b> / 5`;
    else if (state.metric === "count") line = `${t.m_count}: <b>${fmt(p.n5)}</b>`;
    else if (state.metric === "pop") line = `${t.m_pop}: <b>${fmt(p.pop2025)}</b>`;
    else line = `${t.m_exposure}: <b>${fmt(p.exposure)}</b>`;
    return `<b>${esc(p.name)}</b><br>${line}`;
  }
  function quakeLabel(q) {
    const t = T();
    const nm = state.lang === "tr" ? q.name_tr : q.name_en;
    const where = nm || q.place || (q.inside ? byCode.get(q.inside).name : (q.near[0] ? byCode.get(q.near[0]).name : ""));
    return { title: `M${fmt(q.mag, 1)} · ${dateFmt(q.date)}`, where, depth: q.depth != null ? `${t.depth} ${fmt(q.depth)} km` : "" };
  }
  function showTip(ev, html) {
    const tip = document.getElementById("tooltip");
    const wrap = tip.parentElement.getBoundingClientRect();
    tip.innerHTML = html;
    tip.hidden = false;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = ev.clientX - wrap.left + 12, y = ev.clientY - wrap.top + 12;
    if (x + tw > wrap.width) x = Math.max(0, ev.clientX - wrap.left - tw - 12);
    if (y + th > wrap.height) y = Math.max(0, ev.clientY - wrap.top - th - 12);
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function hideTip() { document.getElementById("tooltip").hidden = true; }

  function renderMap() {
    gProv.selectAll("path").attr("fill", (f) => fillFor(byCode.get(f.properties.code)));
    const selF = features.filter((f) => f.properties.code === state.selected);
    gSel.selectAll("path").data(selF).join("path").attr("class", "sel").attr("d", path);
    renderQuakes();
    renderLegend();
    document.getElementById("formula").innerHTML = state.view === "bi" ? T().f_bi : T()["f_" + state.metric];
    document.getElementById("mapTitle").textContent = state.view === "bi" ? T().lg_bi : T()["lg_" + state.metric];
  }

  function renderQuakes() {
    const shown = state.showQuakes ? quakes.filter((q) => q.year <= state.year) : [];
    const cut = state.year - RECENT_YEARS;
    gQuake.selectAll("circle").data(shown, (q) => q.id).join("circle")
      .attr("class", (q) => "quake" + (q.name_tr ? " named" : "") + (q.year > cut ? " recent" : ""))
      .attr("cx", (q) => projection([q.lon, q.lat])[0])
      .attr("cy", (q) => projection([q.lon, q.lat])[1])
      .attr("r", (q) => quakeR(q.mag) / Math.sqrt(currentK))
      .on("pointermove", (ev, q) => {
        const l = quakeLabel(q);
        showTip(ev, `<b>${l.title}</b><br>${esc(l.where)}${l.depth ? "<br>" + l.depth : ""}`);
      })
      .on("pointerleave", hideTip)
      .on("click", (ev, q) => { if (q.inside || q.near[0]) select(q.inside || q.near[0]); });
    document.getElementById("yearOut").textContent = state.year;
    document.getElementById("yearHint").textContent = state.showQuakes ? T().yearHint(state.year, shown.length) : "";
  }

  function renderLegend() {
    const t = T();
    const el = document.getElementById("legend");
    if (state.view === "bi") {
      const s = 22, ox = 34, oy = 4;
      let cells = "";
      for (let h = 0; h < 3; h++) for (let p = 0; p < 3; p++) {
        cells += `<rect x="${ox + p * s}" y="${oy + (2 - h) * s}" width="${s - 1}" height="${s - 1}" fill="${COLORS.bi[h][p]}"/>`;
      }
      el.innerHTML = `<div class="ttl">${t.lg_bi}</div><div class="bi-legend">
        <svg width="${ox + 3 * s + 4}" height="${oy + 3 * s + 18}" role="img" aria-label="${esc(t.lg_bi)}">
          ${cells}
          <text x="${ox}" y="${oy + 3 * s + 13}">${esc(t.bi_x)}</text>
          <text transform="translate(${ox - 6},${oy + 3 * s}) rotate(-90)">${esc(t.bi_y)}</text>
        </svg><p>${esc(t.bi_note)}</p></div>`;
      return;
    }
    const m = state.metric;
    let items;
    if (m === "hazard") {
      const g = ["< 0,1", "0,1–0,2", "0,2–0,3", "0,3–0,4", "≥ 0,4"];
      items = COLORS.hazard.map((c, i) => [c, `${i + 1} · ${state.lang === "tr" ? g[i] : g[i].replace(/,/g, ".")} g`]);
    }
    else {
      const b = BREAKS[m];
      items = COLORS[m].map((c, i) => {
        const lab = i === 0 ? `< ${compact(b[0])}` : `≥ ${compact(b[i - 1])}`;
        return [c, lab];
      });
    }
    const counts = {};
    provinces.forEach((p) => { const c = fillFor(p); counts[c] = (counts[c] || 0) + 1; });
    el.innerHTML = `<div class="ttl">${t["lg_" + m]}</div><div class="swatches">${items.map(([c, l]) =>
      `<div class="sw" title="${counts[c] || 0}"><i style="background:${c}"></i><span>${l}</span></div>`).join("")}</div>`;
  }

  function renderQuakeLegend() {
    const el = document.getElementById("quakeLegend");
    if (!state.showQuakes) { el.innerHTML = ""; return; }
    const mags = [6, 7, 7.8];
    const r = mags.map(quakeR);
    let x = 4, items = "";
    mags.forEach((m, i) => {
      x += r[i];
      items += `<circle cx="${x}" cy="${12 - r[i] + 8}" r="${r[i]}" class="lgq"/><text x="${x}" y="34" text-anchor="middle" class="lgq-t">${fmt(m, 1)}</text>`;
      x += r[i] + 16;
    });
    el.innerHTML = `<div class="ttl">${T().qlg}</div><svg width="${x}" height="38" aria-hidden="true">
      <style>.lgq{fill:var(--quake-fill);stroke:var(--quake-stroke);stroke-width:.9}.lgq-t{fill:var(--muted);font-size:10px}</style>${items}</svg>`;
  }

  // ---------- detail ----------
  function select(code) {
    state.selected = code;
    if (state.view === "table" || state.view === "method") setView("map");
    render();
    if (window.matchMedia("(max-width: 900px)").matches) {
      requestAnimationFrame(() => document.getElementById("detail").scrollIntoView({ block: "start" }));
    }
  }

  function renderDetail() {
    const t = T();
    const el = document.getElementById("detail");
    const p = state.selected && byCode.get(state.selected);
    if (!p) { el.innerHTML = `<div class="empty">${t.detailEmpty}</div>`; return; }
    const ch = p.pop2025 - p.pop2024;
    const near = quakes.filter((q) => q.near.includes(p.code)).sort((a, b) => b.mag - a.mag || b.year - a.year);
    const topN = near.slice(0, 6);
    const hz = COLORS.hazard[p.hazard_class - 1];
    const bi = COLORS.bi[p.bi_h - 1][p.bi_p - 1];
    el.innerHTML = `
      <h2>${esc(p.name)}</h2>
      <p class="plate">${t.plate} ${String(p.code).padStart(2, "0")}</p>
      <dl class="kv">
        <dt>${t.d_pop}</dt><dd>${fmt(p.pop2025)}</dd>
        <dt>${t.d_change}</dt><dd>${ch > 0 ? "+" : ""}${fmt(ch)}</dd>
        <dt>${t.d_area}</dt><dd>${fmt(p.area_km2)} ${t.km2}</dd>
        <dt>${t.d_dens}</dt><dd>${fmt(p.density_pop)} ${t.perKm2}</dd>
      </dl>
      <h3>${t.d_haz}</h3>
      <dl class="kv">
        <dt>${t.d_pga}</dt><dd>${fmt(p.pga_mean, 2)} g</dd>
        <dt>${t.d_pgamax}</dt><dd>${fmt(p.pga_max, 2)} g</dd>
        <dt>${t.d_cls}</dt><dd><span class="pill" style="background:${hz};color:${p.hazard_class >= 4 ? "#fff" : "#222"}">${p.hazard_class} / 5</span></dd>
        <dt>${t.d_exp}</dt><dd>${fmt(p.exposure)}</dd>
        <dt class="wide">${t.d_bi}</dt><dd class="wide"><span class="pill" style="background:${bi};color:${p.bi_h + p.bi_p >= 5 ? "#fff" : "#222"}">${t.biName(t.lvl[p.bi_h - 1], t.lvl[p.bi_p - 1])}</span></dd>
      </dl>
      <h3>${t.d_seis}</h3>
      <dl class="kv">
        <dt>${t.d_n5}</dt><dd>${fmt(p.n5)}</dd>
        <dt>${t.d_n5in}</dt><dd>${fmt(p.n5_inside)}</dd>
        <dt>${t.d_n6}</dt><dd>${fmt(p.n6)}</dd>
        <dt>${t.d_n7}</dt><dd>${fmt(p.n7)}</dd>
        <dt>${t.d_max}</dt><dd>${p.max_mag != null ? `M${fmt(p.max_mag, 1)} · ${p.max_mag_date.slice(0, 4)}` : t.nodata}</dd>
        <dt>${t.d_sd}</dt><dd>${fmt(p.seis_density, 1)}</dd>
      </dl>
      <h3>${t.d_quakes}</h3>
      ${topN.length ? `<ul class="qlist">${topN.map((q) => {
        const l = quakeLabel(q);
        return `<li><span class="m">M${fmt(q.mag, 1)}</span><span><a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(dateFmt(q.date))}</a><small>${esc(l.where)}</small></span></li>`;
      }).join("")}</ul>${near.length > topN.length ? `<p class="hint">${t.d_more(near.length - topN.length)}</p>` : ""}`
        : `<p class="hint">${t.d_noq}</p>`}
      <p class="afad">${t.d_afad}</p>`;
  }

  // ---------- table ----------
  const COLS = [
    { key: "rank", cls: "col-opt" },
    { key: "name", cls: "" },
    { key: "pop", cls: "", get: (p) => p.pop2025 },
    { key: "n5", cls: "col-opt", get: (p) => p.n5 },
    { key: "dens", cls: "col-opt", get: (p) => p.pga_mean },
    { key: "cls", cls: "", get: (p) => p.hazard_class },
    { key: "exp", cls: "", get: (p) => p.exposure },
    { key: "max", cls: "col-opt", get: (p) => p.max_mag ?? -1 }
  ];
  const SORT_MAP = { exposure: "exp" };

  function renderTable() {
    const t = T();
    const sk = SORT_MAP[state.sortKey] || state.sortKey;
    const thead = document.querySelector("#rankTable thead");
    thead.innerHTML = "<tr>" + COLS.map((c) => {
      const sortable = c.key !== "rank";
      const aria = sortable ? ` aria-sort="${c.key === sk ? state.sortDir : "none"}"` : "";
      const inner = sortable ? `<button type="button" data-k="${c.key}">${t.th[c.key]}</button>` : t.th[c.key];
      return `<th class="${c.cls}"${aria} scope="col">${inner}</th>`;
    }).join("") + "</tr>";
    thead.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.k;
      if (k === sk) state.sortDir = state.sortDir === "descending" ? "ascending" : "descending";
      else { state.sortKey = k; state.sortDir = k === "name" ? "ascending" : "descending"; }
      renderTable();
    }));

    const col = COLS.find((c) => c.key === sk);
    const rows = provinces.slice().sort((a, b) => {
      const r = col.key === "name" ? a.name.localeCompare(b.name, "tr") : col.get(a) - col.get(b);
      return (state.sortDir === "ascending" ? r : -r) || a.name.localeCompare(b.name, "tr");
    });
    const maxExp = d3.max(provinces, (p) => p.exposure);
    const q = state.filter.toLocaleLowerCase("tr");
    const tbody = document.querySelector("#rankTable tbody");
    tbody.innerHTML = rows.map((p, i) => ({ p, i })).filter(({ p }) => !q || p.name.toLocaleLowerCase("tr").includes(q)).map(({ p, i }) => `
      <tr data-code="${p.code}">
        <td class="col-opt">${i + 1}</td>
        <td><button type="button" class="rowbtn">${esc(p.name)}</button></td>
        <td>${fmt(p.pop2025)}</td>
        <td class="col-opt">${fmt(p.n5)}</td>
        <td class="col-opt">${fmt(p.pga_mean, 2)}</td>
        <td><span class="pill" style="background:${COLORS.hazard[p.hazard_class - 1]};color:${p.hazard_class >= 4 ? "#fff" : "#222"}">${p.hazard_class}</span></td>
        <td><span class="bar" style="width:${Math.max(2, 48 * p.exposure / maxExp)}px;background:${COLORS.exposure[4]}"></span>${compact(p.exposure)}</td>
        <td class="col-opt">${p.max_mag != null ? fmt(p.max_mag, 1) : t.nodata}</td>
      </tr>`).join("");
    tbody.querySelectorAll("tr").forEach((tr) => tr.addEventListener("click", () => select(+tr.dataset.code)));
  }

  // ---------- views ----------
  function setView(v) {
    state.view = v;
    document.querySelectorAll("[role=tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === v)));
    document.getElementById("view-map").hidden = !(v === "map" || v === "bi");
    document.getElementById("view-table").hidden = v !== "table";
    document.getElementById("view-method").hidden = v !== "method";
    document.getElementById("metricControls").hidden = v === "bi";
    hideTip();
  }

  function render() {
    renderMap();
    renderQuakeLegend();
    renderDetail();
    renderTable();
  }

  // ---------- controls ----------
  function initControls() {
    document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => {
      state.lang = b.dataset.lang;
      try { localStorage.setItem("dn-lang", state.lang); } catch (e) { /* ignore */ }
      applyStatic(); render();
    }));
    document.querySelectorAll("[role=tab]").forEach((b) => b.addEventListener("click", () => { setView(b.dataset.view); render(); }));
    document.querySelector(".tabs").addEventListener("keydown", (ev) => {
      if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
      const tabs = [...document.querySelectorAll("[role=tab]")];
      const i = tabs.findIndex((b) => b.getAttribute("aria-selected") === "true");
      const n = tabs[(i + (ev.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      n.focus(); n.click();
    });
    const slider = document.getElementById("yearSlider");
    slider.addEventListener("input", () => { state.year = +slider.value; renderQuakes(); });
    document.getElementById("quakeToggle").addEventListener("change", (ev) => {
      state.showQuakes = ev.target.checked; renderQuakes(); renderQuakeLegend();
    });
    document.getElementById("playBtn").addEventListener("click", togglePlay);
    document.getElementById("tableSearch").addEventListener("input", (ev) => { state.filter = ev.target.value.trim(); renderTable(); });
    document.getElementById("themeBtn").addEventListener("click", () => {
      const root = document.documentElement;
      const dark = root.dataset.theme ? root.dataset.theme === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.dataset.theme = dark ? "light" : "dark";
      try { localStorage.setItem("dn-theme", root.dataset.theme); } catch (e) { /* ignore */ }
    });
  }

  function togglePlay() {
    const btn = document.getElementById("playBtn");
    const icon = document.getElementById("playIcon");
    const slider = document.getElementById("yearSlider");
    if (playTimer) {
      clearInterval(playTimer); playTimer = null;
      icon.setAttribute("d", "M7 5l12 7-12 7z"); btn.setAttribute("aria-label", T().play);
      return;
    }
    if (!state.showQuakes) { state.showQuakes = true; document.getElementById("quakeToggle").checked = true; renderQuakeLegend(); }
    if (state.year >= 2026) state.year = 1900;
    icon.setAttribute("d", "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"); btn.setAttribute("aria-label", T().pause);
    playTimer = setInterval(() => {
      state.year = Math.min(2026, state.year + 1);
      slider.value = state.year; renderQuakes();
      if (state.year >= 2026) togglePlay();
    }, 90);
  }

  // ---------- boot ----------
  async function boot() {
    try {
      const saved = localStorage.getItem("dn-theme");
      if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
      const lang = localStorage.getItem("dn-lang");
      if (lang === "en" || lang === "tr") state.lang = lang;
    } catch (e) { /* storage unavailable */ }

    const [topo, provs, qs, m] = await Promise.all([
      d3.json("data/provinces.topo.json"), d3.json("data/provinces.json"),
      d3.json("data/quakes.json"), d3.json("data/meta.json")
    ]);
    provinces = provs; quakes = qs.sort((a, b) => b.mag - a.mag); meta = m;
    byCode = new Map(provinces.map((p) => [p.code, p]));

    initMap(topo);
    initControls();
    applyStatic();
    setView("map");
    render();
  }

  boot().catch((err) => {
    console.error(err);
    document.getElementById("detail").textContent = "Veri yüklenemedi / Data could not be loaded.";
  });
})();
