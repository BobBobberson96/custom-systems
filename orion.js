// ============================================================
//  Orion map: where the six systems sit around the Orion Nebula, and the
//  route Cheimon and Ullr take home in Part 5 of the mod.
//  Positions are the ones the systems have in SpaceEngine
//  (tools/export_spaceengine.py and tools/export_se_systems.py).
// ============================================================

const LY_PER_PC = 3.2616;
const DEG = Math.PI / 180;

// ra in hours, dec in degrees, dist in parsecs from Earth.
const NEBULA = { name: "Orion Nebula", ra: 5.5837, dec: -5.319, dist: 398.5, radiusPc: 6 };
const PLACES = [
  {
    id: "aurvandill", name: "Aurvandill", ra: 5.55, dec: -3.0, dist: 375.0, color: "#ffd53a",
    what: "An F-type star with the neutron star Gilean as its distant companion. Home of Cheimon and Ullr.",
    label: { sky: [1, 1], side: [1, 1] },
  },
  {
    id: "danu", name: "Danu-Aine", ra: 5.5593, dec: -2.8985, dist: 374.352, color: "#ffa64d",
    what: "Two orange giant sisters with five planets each. The closest system to Aurvandill.",
    label: { sky: [-1, -1], side: [-1, -1] },
  },
  {
    id: "agneya", name: "Agneya-Uru", ra: 5.5859, dec: -3.564, dist: 385.0, color: "#ffb86b",
    what: "An orange dwarf and a red dwarf circling each other, halfway between Aurvandill and Marici.",
    label: { sky: [1, 0], side: [1, 0] },
  },
  {
    id: "marici", name: "Marici", ra: 5.62, dec: -4.1, dist: 395.0, color: "#9fc4ff",
    what: "A huge blue B-type star, the largest character of all, just outside the nebula.",
    label: { sky: [-1, 0], side: [1, 0] },
  },
  {
    id: "anjea", name: "Anjea", ra: 5.5846, dec: -5.345, dist: 398.0, color: "#ff8f6b",
    what: "A protostar still forming inside the Orion Nebula, about 2 light-years from its centre.",
    label: { sky: [1, 0], side: [1, 0] },
  },
  {
    id: "ugur", name: "Ugur", ra: 5.5935, dec: -5.9965, dist: 406.1, color: "#ff8a2a", blackHole: true,
    what: "A black hole orbited by the brown dwarf Radha and the white dwarf Dogoda, beyond the nebula. The farthest system from Aurvandill.",
    label: { sky: [1, 0], side: [1, 0] },
  },
];
const BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));

// Part 5: stranded when the wormhole home closes, Cheimon and Ullr cross Orion.
const ROUTE = [
  { from: "agneya", to: "marici", how: "They fly on to the next system over." },
  { from: "marici", to: "anjea", how: "Marici slingshots them towards the nebula." },
  { from: "anjea", to: "ugur", how: "Anjea slingshots them on to the black hole." },
  { from: "ugur", to: "danu", how: "Ugur sends them through to the black hole he is paired with, near home.", jump: true },
  { from: "danu", to: "aurvandill", how: "The last stretch home." },
];

// ---------- Geometry ----------
function xyz(p) {
  const ra = p.ra * 15 * DEG, dec = p.dec * DEG;
  return [p.dist * Math.cos(dec) * Math.cos(ra), p.dist * Math.cos(dec) * Math.sin(ra), p.dist * Math.sin(dec)];
}
const lightYears = (a, b) => Math.hypot(...xyz(a).map((v, i) => v - xyz(b)[i])) * LY_PER_PC;
const fmt = (ly) => (ly >= 10 ? Math.round(ly).toLocaleString("en-US") : ly.toFixed(1));

// Each view flattens the positions onto a plane, in parsecs; north is always up.
const D0 = 390, RA0 = 5.585, DEC0 = -4.4;
const north = (p) => (p.dec - DEC0) * DEG * D0;
const VIEWS = {
  sky: {
    label: "From Earth",
    note: "The systems as they would appear in Earth's sky, north up and east to the left. Depth is hidden: some are much farther away than others.",
    at: (p) => [-(p.ra - RA0) * 15 * Math.cos(DEC0 * DEG) * DEG * D0, north(p)],
  },
  side: {
    label: "From the side",
    note: "The same systems seen from the side: Earth is far off to the left, and things get farther from it towards the right.",
    at: (p) => [p.dist - D0, north(p)],
  },
};

// ---------- Drawing ----------
const SVG = "http://www.w3.org/2000/svg";
const W = 800, H = 520, PAD = 70;
function svg(tag, attrs = {}, text) {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  return e;
}
function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

// Where everything is on the picture for one view: pixel positions and the scale used.
function layout(view) {
  const at = VIEWS[view].at;
  const pts = [...PLACES, NEBULA].map(at);
  const [nx, ny] = at(NEBULA), r = NEBULA.radiusPc;
  const xs = [...pts.map((p) => p[0]), nx - r, nx + r], ys = [...pts.map((p) => p[1]), ny - r, ny + r];
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const scale = Math.min((W - 2 * PAD - 120) / (maxX - minX), (H - 2 * PAD) / (maxY - minY));
  const px = ([x, y]) => [W / 2 + (x - (minX + maxX) / 2) * scale, H / 2 - (y - (minY + maxY) / 2) * scale];
  const out = { scale, nebula: [...px(at(NEBULA)), r * scale] };
  for (const p of PLACES) out[p.id] = px(at(p));
  return out;
}

const state = { view: "sky", route: true, selected: "aurvandill" };
const map = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "orion-map", role: "img" });
map.setAttribute("aria-label", "Map of the six systems around the Orion Nebula");
let shown = null; // the layout currently drawn (animated towards the chosen view)

function draw(L) {
  map.replaceChildren();
  const defs = svg("defs");
  const glow = svg("radialGradient", { id: "nebula-glow" });
  glow.append(
    svg("stop", { offset: "0%", "stop-color": "#ff7eb6", "stop-opacity": "0.55" }),
    svg("stop", { offset: "45%", "stop-color": "#b06bff", "stop-opacity": "0.3" }),
    svg("stop", { offset: "100%", "stop-color": "#6f7bff", "stop-opacity": "0" }),
  );
  const arrow = svg("marker", { id: "arrow", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
  arrow.append(svg("path", { d: "M0,1 L9,5 L0,9 z", class: "route-arrow" }));
  defs.append(glow, arrow);
  map.append(defs);

  // the nebula: a soft cloud, its edge and its name
  const [nx, ny, nr] = L.nebula;
  map.append(
    svg("circle", { cx: nx, cy: ny, r: nr * 1.35, fill: "url(#nebula-glow)" }),
    svg("circle", { cx: nx, cy: ny, r: nr, class: "nebula-edge" }),
    svg("text", { x: nx, y: ny + nr * 1.35 + 4, class: "nebula-name", "text-anchor": "middle" }, "Orion Nebula"),
  );

  // Cheimon's route: one arrow per leg, numbered at its middle
  if (state.route) {
    ROUTE.forEach((leg, i) => {
      const [x1, y1] = L[leg.from], [x2, y2] = L[leg.to];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      const gap = Math.min(13, len / 3);
      map.append(svg("line", {
        x1: x1 + ux * gap, y1: y1 + uy * gap, x2: x2 - ux * gap, y2: y2 - uy * gap,
        class: leg.jump ? "route jump" : "route", "marker-end": "url(#arrow)",
      }));
      if (len > 46) {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        map.append(svg("circle", { cx: mx, cy: my, r: 9, class: "leg-dot" }),
          svg("text", { x: mx, y: my + 4, class: "leg-num", "text-anchor": "middle" }, i + 1));
      }
    });
  }

  // the systems: a star (or a black hole) and its name; click one to read about it
  for (const p of PLACES) {
    const [x, y] = L[p.id];
    const g = svg("g", { class: "place" + (state.selected === p.id ? " selected" : ""), tabindex: 0, role: "button" });
    g.setAttribute("aria-label", p.name);
    g.append(svg("circle", { cx: x, cy: y, r: 16, class: "place-hit" }));
    if (p.blackHole) {
      g.append(svg("circle", { cx: x, cy: y, r: 7.5, fill: "none", stroke: p.color, "stroke-width": 2.5 }),
        svg("circle", { cx: x, cy: y, r: 5, fill: "#000" }));
    } else {
      g.append(svg("circle", { cx: x, cy: y, r: 11, fill: p.color, opacity: 0.22 }),
        svg("circle", { cx: x, cy: y, r: 5.5, fill: p.color }));
    }
    const [dx, dy] = p.label[state.view];
    g.append(svg("text", {
      x: x + dx * 13, y: y + dy * 15 + 4, class: "place-name",
      "text-anchor": dx > 0 ? "start" : dx < 0 ? "end" : "middle",
    }, p.name));
    const pick = () => { state.selected = p.id; draw(shown); renderInfo(); };
    g.addEventListener("click", pick);
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    map.append(g);
  }

  // scale bar: a round number of light-years
  const lyPx = L.scale / LY_PER_PC;
  const bar = [50, 25, 20, 10, 5].find((n) => n * lyPx <= 170) || 5;
  const bx = 24, by = H - 22;
  map.append(svg("line", { x1: bx, y1: by, x2: bx + bar * lyPx, y2: by, class: "scale-bar" }),
    svg("text", { x: bx, y: by - 8, class: "scale-text" }, `${bar} light-years`));
}

// Glide from the layout on screen to the chosen view's.
function show(animate = true) {
  const target = layout(state.view);
  if (!shown || !animate || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    shown = target;
    return draw(shown);
  }
  const from = shown, start = performance.now(), ms = 650;
  const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);
  const step = (now) => {
    const t = Math.min(1, (now - start) / ms), e = t * t * (3 - 2 * t);
    shown = Object.fromEntries(Object.keys(target).map((k) => [k, mix(from[k], target[k], e)]));
    draw(shown);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- Page ----------
const content = document.getElementById("content");
const note = el("p", "orion-note");
const info = el("section", "orion-info");

function controls() {
  const bar = el("div", "orion-controls");
  const views = el("div", "view-switch");
  views.setAttribute("role", "group");
  views.setAttribute("aria-label", "Point of view");
  for (const [id, v] of Object.entries(VIEWS)) {
    const b = el("button", "view-btn", v.label);
    b.type = "button";
    b.setAttribute("aria-pressed", state.view === id);
    b.addEventListener("click", () => {
      state.view = id;
      for (const other of views.children) other.setAttribute("aria-pressed", other === b);
      note.textContent = v.note;
      show();
    });
    views.append(b);
  }
  const toggle = el("label", "route-toggle");
  const box = el("input");
  box.type = "checkbox";
  box.checked = state.route;
  box.addEventListener("change", () => { state.route = box.checked; draw(shown); legs.hidden = !box.checked; });
  toggle.append(box, " Cheimon and Ullr's route home (Part 5: Across Orion)");
  bar.append(views, toggle);
  return bar;
}

function renderInfo() {
  const p = BY_ID[state.selected];
  const home = BY_ID.aurvandill;
  const facts = el("dl", "orion-facts");
  const add = (k, v) => facts.append(el("dt", null, k), el("dd", null, v));
  add("From Earth", `${fmt(p.dist * LY_PER_PC)} light-years`);
  if (p !== home) add("From Aurvandill", `${fmt(lightYears(p, home))} light-years`);
  add("From the nebula's centre", `${fmt(lightYears(p, NEBULA))} light-years`);
  const link = el("a", "orion-link", "Open in the System Chart");
  link.href = `chart.html#${p.chart || p.id}`;
  info.replaceChildren(el("h2", null, p.name), el("p", null, p.what), facts, link);
}

// The route, leg by leg, with how far each one is.
const legs = el("section", "orion-legs");
function renderLegs() {
  const list = el("ol");
  let total = 0;
  for (const leg of ROUTE) {
    const a = BY_ID[leg.from], b = BY_ID[leg.to], ly = lightYears(a, b);
    total += ly;
    const li = el("li");
    li.append(el("strong", null, `${a.name} → ${b.name}`), el("span", "leg-far", `${fmt(ly)} light-years`), el("span", "leg-how", leg.how));
    list.append(li);
  }
  legs.append(
    el("h2", null, "The way home"),
    el("p", null, "At the end of Part 4 the wormhole home closes before Cheimon and Ullr can get through. Part 5 follows them from system to system until they are back at Aurvandill."),
    list,
    el("p", "leg-total", `About ${fmt(total)} light-years in all.`),
  );
}

note.textContent = VIEWS[state.view].note;
renderLegs();
renderInfo();
content.append(controls(), map, note, info, legs);
show(false);
