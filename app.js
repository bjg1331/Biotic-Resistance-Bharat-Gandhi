/*
 * Biotic resistance in freshwater ecosystems: three studies compared.
 * All content comes from data/studies.json (extracted from the papers);
 * the world map is drawn from data/countries-110m.json. No libraries.
 */

const VERDICT_COLORS = { Supported: "#2e7d4f", Undecided: "#8a8a8a", Questioned: "#b23a48" };
const color = (study) => VERDICT_COLORS[study.verdict];

let data;

const getJSON = (url) => fetch(url).then((res) => res.json());

Promise.all([getJSON("data/studies.json"), getJSON("data/countries-110m.json")])
  .then(([studies, world]) => {
    data = studies;
    renderHeader();
    renderTabs("paperTabs", data.studies.map((s) => s.label), (i) => renderPaper(data.studies[i]));
    renderPaper(data.studies[0]);
    renderDifferences(world);
    renderReferences();
  })
  .catch(() => {
    document.querySelector("main").innerHTML =
      "<p>Could not load the page data. If you opened index.html directly, serve the folder instead, e.g. <code>python3 -m http.server</code>.</p>";
  });

// ---------- Shared helpers ----------

// Row of buttons where exactly one is active; onSelect receives the clicked button's index.
function renderTabs(containerId, labels, onSelect) {
  const box = document.getElementById(containerId);
  box.innerHTML = labels.map((label, i) => `<button class="${i ? "" : "active"}">${label}</button>`).join("");
  box.querySelectorAll("button").forEach((btn, i) => {
    btn.onclick = () => {
      box.querySelector(".active").classList.remove("active");
      btn.classList.add("active");
      onSelect(i);
    };
  });
}

function badge(study) {
  return `<span class="badge" style="background:${color(study)}">${study.verdict}</span>`;
}

// Every source item (anything with ref, page and excerpt) is registered once and gets a stable index,
// which clickable elements carry in data-source so the popup can look it up.
const sources = [];
const sourceIndex = new Map();

function register(study, item) {
  if (!sourceIndex.has(item)) {
    sourceIndex.set(item, sources.length);
    sources.push({ study, item });
  }
  return sourceIndex.get(item);
}

function refLink(study, item) {
  return `<button class="ref" data-source="${register(study, item)}" title="Show source">[${item.ref}]</button>`;
}

// Popup with the exact passage and a link to the publisher's free PDF at that page.
function openSource(index) {
  const { study, item } = sources[index];
  const dialog = document.getElementById("source");
  dialog.innerHTML = `
    <div class="dialog-body">
      <button class="close" aria-label="Close">×</button>
      <h3>${study.label} <span class="muted">[${item.ref}]</span></h3>
      <blockquote>${item.excerpt}</blockquote>
      <a href="${study.pdfUrl}#page=${item.page}" target="_blank">Open the PDF at page ${item.page} ↗</a>
    </div>`;
  dialog.showModal();
}

// One listener for the whole page: open a source, or close the popup via × or a click on the backdrop.
document.addEventListener("click", (e) => {
  const dialog = document.getElementById("source");
  const trigger = e.target.closest("[data-source]");
  if (trigger) openSource(trigger.dataset.source);
  else if (e.target === dialog || e.target.closest(".close")) dialog.close();
});

function renderHeader() {
  const h = data.hypothesis;
  document.getElementById("statement").textContent = h.statement;
  document.getElementById("origin").innerHTML =
    `Origin: ${h.origin}. Definition from the <a href="${h.sourceUrl}" target="_blank">${h.source}</a>.`;
}

function renderReferences() {
  document.getElementById("references").innerHTML = data.studies
    .map((s) => `<li>${s.citation} <a href="${s.url}" target="_blank">${s.url}</a></li>`)
    .join("");
}

// ---------- 1. The three papers ----------

// First line bold, following lines small (used in the cause → effect boxes).
function stack(lines) {
  return lines.map((t, i) => (i ? `<small>${t}</small>` : `<b>${t}</b>`)).join("<br>");
}

function quote(label, study, q) {
  return `<blockquote><small class="quote-label">${label}</small>“${q.text}” ${refLink(study, q)}</blockquote>`;
}

function pointList(study, points) {
  return `<ul>${points.map((p) => `<li>${p.text} ${refLink(study, p)}</li>`).join("")}</ul>`;
}

function renderPaper(s) {
  const v = s.variables;
  document.getElementById("paper").innerHTML = `
    <h3>${s.label} ${badge(s)}</h3>
    <p class="muted">${s.citation} <a href="${s.url}" target="_blank">DOI ↗</a><br><small>${s.pages}</small></p>
    <p class="lead">${s.oneLiner}</p>
    <div class="paper-grid">
      <dl class="facts">${s.facts.map(([k, val]) => `<dt>${k}</dt><dd>${val}</dd>`).join("")}</dl>
      <div>
        ${quote("Hypothesis, in the authors' words", s, s.hypothesisQuote)}
        ${quote("Conclusion, in the authors' words", s, s.conclusionQuote)}
        <div class="flow">
          <div class="box">${stack(v.cause)}</div>
          <span class="arrow">→</span>
          <div class="box">${stack(v.effect)}</div>
        </div>
      </div>
    </div>
    <div class="filters" id="stepTabs"></div>
    <div id="step" class="step"></div>`;

  // H, O, C, E steps. Context also lists what was controlled for; Evidence also shows the result charts.
  const keys = Object.keys(data.dimensions);
  const extra = {
    C: `<p class="muted"><small>Controlled for: ${v.controls.join("; ")}</small></p>`,
    E: s.charts.map((c) => renderChart(s, c)).join(""),
  };
  const showStep = (i) => {
    const key = keys[i];
    document.getElementById("step").innerHTML =
      `<h4>${data.dimensions[key]}</h4><p>${s[key].explain}</p>${pointList(s, s[key].points)}${extra[key] || ""}`;
  };
  renderTabs("stepTabs", keys.map((k) => `${k}: ${data.dimensions[k].split(":")[0]}`), showStep);
  showStep(0);
}

// Horizontal bar chart of numbers reported in the paper; bars are scaled to the largest value.
function renderChart(s, c) {
  const max = Math.max(...c.bars.map(([, value]) => value));
  const rows = c.bars
    .map(([label, value]) => `
      <div class="bar-row" title="${label}: ${value} ${c.unit}">
        <span>${label}</span>
        <div class="track"><div class="bar${c.highlight === label ? " hl" : ""}" style="width:${(value / max) * 100}%"></div></div>
        <b>${value}</b>
      </div>`)
    .join("");
  return `<figure class="chart">
    <figcaption>${c.title} <small class="muted">(${c.unit})</small> ${refLink(s, c)}</figcaption>
    ${rows}
  </figure>`;
}

// ---------- 2. How the studies differ: map, measurement table, meaning tracks ----------

function renderDifferences(world) {
  renderLegend();
  renderMap(world);
  renderMeasurement();
  renderMeaning();
}

// An aspect's "src", e.g. "O2", points to a study's point (here the 3rd Operationalization point),
// which holds the reference and excerpt.
const sourceOf = (s, src) => s[src[0]].points[Number(src.slice(1))];

let focused = null;

function renderLegend() {
  const legend = document.getElementById("legend");
  legend.innerHTML = data.studies
    .map((s) => `<button class="chip" data-study="${s.id}"><span class="dot" style="background:${color(s)}"></span>${s.label} <small>${s.verdict}</small></button>`)
    .join("");
  legend.querySelectorAll(".chip").forEach((chip) => (chip.onclick = () => focusStudy(chip.dataset.study)));
}

// Highlight one study across legend, map, table and tracks; clicking it again shows all.
function focusStudy(id) {
  focused = focused === id ? null : id;
  document.querySelectorAll("#differences [data-study]").forEach((node) => {
    node.classList.toggle("faded", focused !== null && node.dataset.study !== focused);
  });
}

// Equirectangular projection, cropped to 84°N–58°S (Antarctica is not needed).
const MAP = { width: 960, north: 84, south: -58 };
const project = ([lon, lat]) => [((lon + 180) / 360) * MAP.width, ((MAP.north - lat) / 360) * MAP.width];

// TopoJSON stores coordinates as quantized, delta-encoded integers; decode them to [lon, lat].
function decodeArcs(topo) {
  const [sx, sy] = topo.transform.scale;
  const [tx, ty] = topo.transform.translate;
  return topo.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]);
  });
}

// One SVG path for all land (a negative arc index means the arc is read backwards).
// Rings that cross the 180° meridian (Russia, Fiji) are kept continuous; the overflow is clipped by the SVG.
function landPath(topo) {
  const arcs = decodeArcs(topo);
  const ring = (ids) => ids.flatMap((i) => (i < 0 ? [...arcs[~i]].reverse() : arcs[i]));
  const unwrap = (pts) => {
    let shift = 0;
    return pts.map(([lon, lat], i) => {
      if (i > 0) shift += Math.round((pts[i - 1][0] - lon) / 360) * 360;
      return [lon + shift, lat];
    });
  };
  const rings = topo.objects.land.geometries.flatMap((g) => (g.type === "Polygon" ? g.arcs : g.arcs.flat()));
  return rings
    .map((r) => "M" + unwrap(ring(r)).map((p) => project(p).map((n) => n.toFixed(1)).join(",")).join("L") + "Z")
    .join("");
}

// Site studies get a labelled marker; the global study tints all land.
function renderMap(world) {
  const height = ((MAP.north - MAP.south) / 360) * MAP.width;
  const land = landPath(world);
  const global = data.studies.find((s) => s.map.global);
  const sites = data.studies
    .filter((s) => !s.map.global)
    .map((s) => {
      const [x, y] = project([s.map.lon, s.map.lat]);
      const right = x < MAP.width / 2; // put the label on the side with more room
      return `<g class="site" data-study="${s.id}" style="color:${color(s)}">
        <circle class="halo" cx="${x}" cy="${y}" r="16"/><circle cx="${x}" cy="${y}" r="6"/>
        <text x="${right ? x + 14 : x - 14}" y="${y + 5}" text-anchor="${right ? "start" : "end"}">${s.label} · ${s.map.label}</text>
      </g>`;
    })
    .join("");
  document.getElementById("map").innerHTML = `
    <svg viewBox="0 0 ${MAP.width} ${height.toFixed(0)}" role="img" aria-label="Where each study was done">
      <path class="land" d="${land}"/>
      <path class="land-tint" data-study="${global.id}" style="fill:${color(global)}" d="${land}"/>
      ${sites}
    </svg>
    <p class="map-caption" data-study="${global.id}">
      <span class="swatch" style="background:${color(global)}"></span>Shaded land: ${global.label} · ${global.map.label}
    </p>`;
}

// Table: one row per measurement aspect, one column per study.
function renderMeasurement() {
  const head = data.studies
    .map((s) => `<th data-study="${s.id}"><span class="dot" style="background:${color(s)}"></span>${s.label}</th>`)
    .join("");
  const rows = data.aspects
    .filter((a) => a.type === "measurement")
    .map((a) => {
      const cells = data.studies
        .map((s) => {
          const v = s.operationalization[a.key];
          return `<td data-study="${s.id}">${v.text} ${refLink(s, sourceOf(s, v.src))}</td>`;
        })
        .join("");
      return `<tr><th><b>${a.label}</b><small>${a.why}</small></th>${cells}</tr>`;
    })
    .join("");
  document.getElementById("measurement").innerHTML = `<tr><th></th>${head}</tr>${rows}`;
}

// Tracks: one row per meaning aspect; each study is a dot placed on that aspect's axis.
function renderMeaning() {
  document.getElementById("meaning").innerHTML = data.aspects
    .filter((a) => a.type === "meaning")
    .map((a) => {
      const stops = a.axis
        .map((label, i) => {
          const dots = data.studies
            .filter((s) => s.operationalization[a.key].pos === i)
            .map((s) => studyDot(s, s.operationalization[a.key]))
            .join("");
          return `<div class="stop"><div class="dots">${dots}</div><span>${label}</span></div>`;
        })
        .join("");
      return `<div class="track-row">
        <div class="track-label"><b>${a.label}</b><small>${a.why}</small></div>
        <div class="axis" style="grid-template-columns: repeat(${a.axis.length}, 1fr)">${stops}</div>
      </div>`;
    })
    .join("");
}

// A study's dot on a track: hovering shows its detail, clicking opens the source.
function studyDot(s, v) {
  return `<button class="study-dot" data-study="${s.id}" data-source="${register(s, sourceOf(s, v.src))}"
    style="background:${color(s)}" title="${s.label}: ${v.text}">${s.label[0]}</button>`;
}
