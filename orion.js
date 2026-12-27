// ============================================================
//  Orion map (on the home page): where the six systems sit around the Orion
//  Nebula, the real stars nearby, and the route Cheimon and Ullr take home in
//  Part 5 of the mod.
//  The systems' positions are the ones they have in SpaceEngine
//  (tools/export_spaceengine.py and tools/export_se_systems.py).
// ============================================================

const LY_PER_PC = 3.2616;
const DEG = Math.PI / 180;

// ra in hours, dec in degrees, dist in parsecs from Earth.
const NEBULA = { name: "Orion Nebula", ra: 5.5837, dec: -5.319, dist: 398.5, radiusPc: 6 };

// label: which way the name sits from the dot, per view ([1, 0] = to the right).
// real: a real star or nebula.  core: only named in the close-up of the nebula's heart.
// far: the views it falls outside of (shown as an arrow at the map's edge).
// skip: the views it is left out of altogether (to keep the edge arrows apart).
const PLACES = [
  {
    id: "aurvandill", name: "Aurvandill", ra: 5.55, dec: -3.0, dist: 375.0, color: "#ffd53a",
    what: "An F-type star with the neutron star Gilean as its distant companion. Home of Cheimon and Ullr.",
    label: { sky: [1, 1], side: [1, 1] },
  },
  {
    id: "danu", name: "Danu-Aine", ra: 5.5593, dec: -2.8985, dist: 374.352, color: "#ffa64d",
    what: "Two orange giant sisters with five planets each. The closest system to Aurvandill.",
    label: { sky: [1, -1], side: [-1, -1] },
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

  // ---- real stars (catalogue positions; distances are approximate) ----
  {
    id: "trapezium", name: "Trapezium Cluster", ra: 5.5879, dec: -5.39, dist: 398.5, real: true, core: true,
    what: "A real cluster of young, very hot stars at the heart of the Orion Nebula. Their light is what makes the nebula glow, and most of it comes from one star, Theta1 Orionis C, the brightest of the four that give the cluster its name.",
    label: { sky: [1, 0], side: [1, 0] },
  },
  {
    id: "theta2", name: "Theta2 Orionis", ra: 5.5897, dec: -5.416, dist: 398.5, real: true, core: true,
    what: "A real system of eight stars right beside the Trapezium. Ugur finds it by far the most interesting system around.",
    label: { sky: [1, 0], side: [1, 0] },
  },
  {
    id: "mintaka", name: "Mintaka", ra: 5.5334, dec: -0.299, dist: 380, real: true,
    what: "A real star: the western end of Orion's Belt.",
    label: { sky: [0, -1], side: [0, -1] },
  },
  {
    id: "alnilam", name: "Alnilam", ra: 5.6036, dec: -1.202, dist: 385, real: true,
    what: "A real star: the middle of Orion's Belt. Its distance is poorly known, so the map puts it level with the rest of the Belt.",
    label: { sky: [0, -1], side: [0, -1] },
  },
  {
    id: "alnitak", name: "Alnitak", ra: 5.6793, dec: -1.943, dist: 387, real: true,
    what: "A real star: the eastern end of Orion's Belt.",
    label: { sky: [0, 1], side: [0, -1] },
  },
  {
    id: "rigel", name: "Rigel", ra: 5.2423, dec: -8.2017, dist: 264, real: true, far: ["sky", "side"],
    what: "A real star: the blue supergiant at Orion's foot and the constellation's brightest star. It is much closer to Earth than the nebula.",
    label: { sky: [0, -1], side: [0, -1] },
  },
  {
    id: "sigma", name: "Sigma Orionis", ra: 5.6458, dec: -2.6001, dist: 387, real: true,
    what: "A real system of at least five stars just below Orion's Belt. Its light is what makes the gas behind the Horsehead Nebula glow.",
    label: { sky: [0, 1], side: [1, 0] },
  },
  {
    id: "iota", name: "Iota Orionis", ra: 5.5906, dec: -5.9099, dist: 412, real: true,
    what: "A real star, also called Hatysa: the brightest star of Orion's Sword, at its southern tip. From Earth, Ugur sits almost exactly in front of it.",
    label: { sky: [-1, 0], side: [1, 0] },
  },
  {
    id: "ori42", name: "42 Orionis", ra: 5.5898, dec: -4.8384, dist: 271, real: true, far: ["side"],
    what: "A real star at the northern end of Orion's Sword, lighting up the Running Man Nebula. Its measured distance puts it well in front of the Orion Nebula, though it may really belong with it.",
    label: { sky: [1, 0], side: [1, 0] },
  },
  {
    id: "eta", name: "Eta Orionis", ra: 5.4079, dec: -2.3971, dist: 299, real: true, far: ["side"],
    what: "A real system of several hot blue stars west of Orion's Belt, somewhat closer to Earth than the Belt is.",
    label: { sky: [0, -1], side: [0, -1] },
  },
  {
    id: "betelgeuse", name: "Betelgeuse", ra: 5.9195, dec: 7.4071, dist: 168, real: true, far: ["sky", "side"],
    what: "A real star: the red supergiant at Orion's shoulder, so large that it would swallow the orbit of Mars. It is expected to explode as a supernova one day.",
    label: { sky: [0, -1], side: [0, -1] },
  },
  {
    id: "bellatrix", name: "Bellatrix", ra: 5.4189, dec: 6.3497, dist: 77, real: true, far: ["sky", "side"], skip: ["side"],
    what: "A real star: the blue giant at Orion's other shoulder. It is by far the closest of Orion's bright stars to Earth.",
    label: { sky: [0, -1], side: [0, -1] },
  },
  {
    id: "saiph", name: "Saiph", ra: 5.7959, dec: -9.6696, dist: 198, real: true, far: ["sky", "side"], skip: ["side"],
    what: "A real star: the blue supergiant at Orion's knee, opposite Rigel.",
    label: { sky: [0, -1], side: [0, -1] },
  },
  {
    id: "bn", name: "BN Object", ra: 5.5873, dec: -5.373, dist: 398.7, real: true, core: true,
    what: "The real Becklin-Neugebauer Object: a massive newborn star hidden in the dust just behind the Trapezium, seen only in infrared light. It is racing away from the cluster after being flung out of it a few thousand years ago.",
    label: { sky: [-1, 0], side: [1, 0] },
  },
  {
    id: "m43", name: "M43", ra: 5.592, dec: -5.2674, dist: 398.5, real: true, core: true,
    what: "A real nebula, also called De Mairan's Nebula: the small round patch on the Orion Nebula's northern edge, split from it by a lane of dark dust. One hot star, NU Orionis, lights it.",
    label: { sky: [1, 0], side: [1, 0] },
  },
  {
    id: "runningman", name: "Running Man Nebula", ra: 5.5878, dec: -4.78, dist: 400, real: true, skip: ["sky"],
    what: "A real nebula just north of the Orion Nebula, named for the dark shape of a running figure in its blue glow. From Earth it sits right around 42 Orionis, the star said to light it.",
    label: { sky: [1, 0], side: [1, 0] },
  },
  {
    id: "v380", name: "V380 Orionis", ra: 5.6071, dec: -6.716, dist: 380, real: true,
    what: "A real young system of at least three stars south of the Orion Nebula. It lights the little nebula NGC 1999, famous for the keyhole-shaped hole in its middle, which is truly empty space and not a dark cloud.",
    label: { sky: [0, 1], side: [1, 0] },
  },
  {
    id: "horsehead", name: "Horsehead Nebula", ra: 5.6814, dec: -2.47, dist: 400, real: true,
    what: "A real dark nebula: a cloud of dust shaped like a horse's head, standing out against the red glow of gas lit by Sigma Orionis.",
    label: { sky: [-1, 0], side: [1, 0] },
  },
  {
    id: "flame", name: "Flame Nebula", ra: 5.6983, dec: -1.85, dist: 414, real: true,
    what: "A real nebula right beside Alnitak, glowing like a flame with dark lanes of dust across it. A cluster of newborn stars hides inside.",
    label: { sky: [-1, 0], side: [0, -1] },
  },
  {
    id: "m78", name: "M78", ra: 5.7796, dec: 0.014, dist: 415, real: true,
    what: "A real nebula north-east of Orion's Belt: the brightest reflection nebula in the sky, a cloud of dust shining blue with the light of the young stars inside it.",
    label: { sky: [0, 1], side: [-1, 0] },
  },
  {
    id: "meissa", name: "Meissa", ra: 5.5856, dec: 9.934, dist: 337, real: true, far: ["sky", "side"],
    what: "A real star, also called Lambda Orionis: the hot blue giant that marks Orion's head.",
    label: { sky: [0, -1], side: [0, -1] },
  },
  {
    // dist 0 puts it at Earth; its ra and dec only steer its edge arrow clear of 42 Orionis's
    id: "sun", name: "The Sun", ra: 5.585, dec: 8.9, dist: 0, real: true, far: ["side"], skip: ["sky"],
    what: "Our own star, far off the map to the left: every view From Earth is the view from here. The Solar System characters Cheimon meets in Part 4 live around it.",
    label: { sky: [0, -1], side: [0, -1] },
  },
];
const BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));
const CORE = ["anjea", "trapezium", "theta2", "bn", "m43"]; // what the close-up shows
const BELT = ["mintaka", "alnilam", "alnitak"];
const SWORD = ["ori42", "trapezium", "iota"];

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
const W = 800, H = 660, PAD = 56, EDGE = 30;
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
const isFar = (p, view) => (p.far || []).includes(view);
const isSkipped = (p, view) => (p.skip || []).includes(view);

// Where everything is on the picture for one view: pixel positions and the scale used.
// Places outside the frame are pinned to its edge, in their direction.
function layout(view) {
  const at = VIEWS[view].at;
  const framed = PLACES.filter((p) => !isFar(p, view) && !isSkipped(p, view));
  const [nx, ny] = at(NEBULA), r = NEBULA.radiusPc;
  const xs = [...framed.map((p) => at(p)[0]), nx - r, nx + r], ys = [...framed.map((p) => at(p)[1]), ny - r, ny + r];
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const scale = Math.min((W - 2 * PAD - 120) / (maxX - minX), (H - 2 * PAD) / (maxY - minY));
  const px = ([x, y]) => [W / 2 + (x - (minX + maxX) / 2) * scale, H / 2 - (y - (minY + maxY) / 2) * scale];
  const out = { scale, nebula: [...px(at(NEBULA)), r * scale] };
  for (const p of PLACES) {
    let [x, y] = px(at(p));
    if (isFar(p, view)) {
      const dx = x - W / 2, dy = y - H / 2;
      const k = Math.min((W / 2 - EDGE) / Math.abs(dx || 1e-9), (H / 2 - EDGE) / Math.abs(dy || 1e-9));
      [x, y] = [W / 2 + dx * k, H / 2 + dy * k];
    }
    out[p.id] = [x, y];
  }
  return out;
}

const state = { view: "sky", route: true, selected: "aurvandill" };
const map = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "orion-map", role: "img" });
map.setAttribute("aria-label", "Map of the six systems around the Orion Nebula");
const closeup = svg("svg", { viewBox: "0 0 340 240", class: "orion-closeup", role: "img" });
closeup.setAttribute("aria-label", "Close-up of the heart of the Orion Nebula");
let shown = null; // the layout currently drawn (animated towards the chosen view)

function select(id) {
  state.selected = id;
  draw(shown);
  renderInfo();
}
function clickable(g, p) {
  g.setAttribute("tabindex", 0);
  g.setAttribute("role", "button");
  g.setAttribute("aria-label", p.name);
  g.addEventListener("click", () => select(p.id));
  g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(p.id); } });
}

// One place's dot and name, at (x, y).
function marker(p, x, y, [dx, dy], named = true) {
  const g = svg("g", { class: `place${p.real ? " real" : ""}${state.selected === p.id ? " selected" : ""}` });
  g.append(svg("circle", { cx: x, cy: y, r: p.real ? 11 : 16, class: "place-hit" }));
  if (p.blackHole) {
    g.append(svg("circle", { cx: x, cy: y, r: 7.5, fill: "none", stroke: p.color, "stroke-width": 2.5 }),
      svg("circle", { cx: x, cy: y, r: 5, fill: "#000" }));
  } else if (p.real) {
    g.append(svg("path", { d: `M${x},${y - 6} L${x + 1.6},${y - 1.6} L${x + 6},${y} L${x + 1.6},${y + 1.6} L${x},${y + 6} L${x - 1.6},${y + 1.6} L${x - 6},${y} L${x - 1.6},${y - 1.6} Z`, class: "real-star" }));
  } else {
    g.append(svg("circle", { cx: x, cy: y, r: 11, fill: p.color, opacity: 0.22 }),
      svg("circle", { cx: x, cy: y, r: 5.5, fill: p.color }));
  }
  if (named) {
    const off = p.real ? 10 : 13;
    g.append(svg("text", {
      x: x + dx * off, y: y + dy * (off + 2) + 4, class: "place-name",
      "text-anchor": dx > 0 ? "start" : dx < 0 ? "end" : "middle",
    }, p.name));
  }
  clickable(g, p);
  return g;
}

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
    svg("text", { x: nx, y: ny + nr * 1.35 + 6, class: "nebula-name", "text-anchor": "middle" }, "Orion Nebula"),
  );

  // Orion's Belt: a faint line through its three stars (when all three are in the frame)
  if (BELT.every((id) => !isFar(BY_ID[id], state.view))) {
    map.append(svg("polyline", { points: BELT.map((id) => L[id].join(",")).join(" "), class: "belt-line" }));
    const [bx, by] = L[BELT[0]];
    map.append(svg("text", { x: bx + 14, y: by + 4, class: "belt-name" }, "Orion's Belt"));
  }

  // Orion's Sword: the same, hanging below the Belt through the nebula
  if (SWORD.every((id) => !isFar(BY_ID[id], state.view))) {
    map.append(svg("polyline", { points: SWORD.map((id) => L[id].join(",")).join(" "), class: "belt-line" }));
    const [sx, sy] = L[SWORD[2]];
    map.append(svg("text", { x: sx - 12, y: sy + 24, class: "belt-name", "text-anchor": "end" }, "Orion's Sword"));
  }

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
      if (len > 80) {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        map.append(svg("circle", { cx: mx, cy: my, r: 9, class: "leg-dot" }),
          svg("text", { x: mx, y: my + 4, class: "leg-num", "text-anchor": "middle" }, i + 1));
      }
    });
  }

  // the real stars first, then the systems on top; the nebula's core stars are only named in the close-up
  for (const p of [...PLACES.filter((p) => p.real), ...PLACES.filter((p) => !p.real)]) {
    const [x, y] = L[p.id];
    if (isSkipped(p, state.view)) continue;
    if (isFar(p, state.view)) {
      // outside the frame: an arrow at the edge pointing its way
      const a = Math.atan2(y - H / 2, x - W / 2) / DEG;
      const g = svg("g", { class: `place real edge${state.selected === p.id ? " selected" : ""}` });
      g.append(svg("circle", { cx: x, cy: y, r: 14, class: "place-hit" }),
        svg("path", { d: "M-6,-6 L7,0 L-6,6 Z", class: "edge-arrow", transform: `translate(${x},${y}) rotate(${a})` }));
      const left = x > W / 2;
      if (y < EDGE + 2) {
        // pinned to the top edge: the name goes beside the arrow, clear of the Belt below
        g.append(svg("text", { x: x + (left ? 14 : -14), y: y + 4, class: "place-name", "text-anchor": left ? "start" : "end" }, p.name));
      } else {
        g.append(svg("text", { x: x + (left ? 8 : -8), y: y + (y > H / 2 ? -14 : 22), class: "place-name", "text-anchor": left ? "end" : "start" }, p.name));
      }
      clickable(g, p);
      map.append(g);
    } else if (p.core) {
      map.append(svg("circle", { cx: x, cy: y, r: 1.6, class: "core-dot" }));
    } else {
      map.append(marker(p, x, y, p.label[state.view]));
    }
  }

  // scale bar: a round number of light-years
  const lyPx = L.scale / LY_PER_PC;
  const bar = [50, 25, 20, 10, 5].find((n) => n * lyPx <= 170) || 5;
  const bx = 24, by = H - 20;
  map.append(svg("line", { x1: bx, y1: by, x2: bx + bar * lyPx, y2: by, class: "scale-bar" }),
    svg("text", { x: bx, y: by - 8, class: "scale-text" }, `${bar} light-years`));

  drawCloseup();
}

// The heart of the nebula, enlarged: Anjea beside the Trapezium and Theta2 Orionis.
function drawCloseup() {
  const at = VIEWS[state.view].at, CW = 340, CH = 240;
  const pts = CORE.map((id) => at(BY_ID[id]));
  const mid = [0, 1].map((i) => (Math.min(...pts.map((p) => p[i])) + Math.max(...pts.map((p) => p[i]))) / 2);
  const reach = Math.max(0.3, ...pts.flatMap((p) => p.map((v, i) => Math.abs(v - mid[i]))));
  const scale = 62 / reach; // the three sit within 62px of the middle, leaving room for their names
  const px = ([x, y]) => [CW * 0.33 + (x - mid[0]) * scale, CH / 2 - 14 - (y - mid[1]) * scale];
  closeup.replaceChildren(svg("rect", { x: 1, y: 1, width: CW - 2, height: CH - 2, rx: 14, class: "closeup-frame" }));
  const [cx, cy] = px(at(NEBULA));
  if (cx > 8 && cx < CW - 8 && cy > 14 && cy < CH - 40) {
    const left = cx > CW / 2;
    closeup.append(svg("circle", { cx, cy, r: 2.5, class: "closeup-centre" }),
      svg("text", { x: cx + (left ? -7 : 7), y: cy + 4, class: "scale-text", "text-anchor": left ? "end" : "start" }, "nebula's centre"));
  }
  CORE.forEach((id, i) => closeup.append(marker(BY_ID[id], ...px(pts[i]), BY_ID[id].label[state.view])));
  const ly = [2, 1, 0.5, 0.25].find((n) => (n * scale) / LY_PER_PC <= 110) || 0.25;
  const w = (ly * scale) / LY_PER_PC, bx = 14, by = CH - 14;
  closeup.append(svg("line", { x1: bx, y1: by, x2: bx + w, y2: by, class: "scale-bar" }),
    svg("text", { x: bx, y: by - 7, class: "scale-text" }, `${ly} light-year${ly === 1 ? "" : "s"}`));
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

// ---------- The section on the home page ----------
const root = document.getElementById("orion");
const note = el("p", "orion-note");
const info = el("section", "orion-info");
const legs = el("details", "orion-legs");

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
  add("From Earth", `about ${fmt(p.dist * LY_PER_PC)} light-years`);
  if (p !== home) add("From Aurvandill", `${fmt(lightYears(p, home))} light-years`);
  add("From the nebula's centre", `${fmt(lightYears(p, NEBULA))} light-years`);
  info.replaceChildren(el("h3", null, p.name), el("p", null, p.what), facts);
  if (!p.real) {
    const link = el("a", "orion-link", "Open in the System Chart");
    link.href = `chart.html#${p.id}`;
    info.append(link);
  }
}

// The route, leg by leg, with how far each one is.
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
    el("summary", null, "The way home, leg by leg"),
    el("p", null, "At the end of Part 4 the wormhole home closes before Cheimon and Ullr can get through. Part 5 follows them from system to system until they are back at Aurvandill."),
    list,
    el("p", "leg-total", `About ${fmt(total)} light-years in all.`),
  );
}

const key = el("p", "orion-key");
key.append(el("span", "key-system", "●"), " my systems   ", el("span", "key-real", "✦"), " real stars and nebulae   Click one to read about it.");

const heart = el("figure", "orion-heart");
heart.append(closeup, el("figcaption", null, "The heart of the nebula, enlarged"));
const below = el("div", "orion-below");
below.append(heart, info);

note.textContent = VIEWS[state.view].note;
renderLegs();
renderInfo();
root.append(el("h2", null, "Where the systems are"), controls(), map, key, note, below, legs);
show(false);
