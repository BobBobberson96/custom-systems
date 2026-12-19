// ============================================================
//  Aurvandillian System — rendering and navigation.
//  Data lives in bodies.js (generated) and system.js (layout).
// ============================================================

const $ = (id) => document.getElementById(id);
const stage = $("stage");
const backBtn = $("back-btn");
const viewTitle = $("view-title");
const menu = $("menu");
const menuTitle = $("menu-title");
const menuZoom = menu.querySelector('[data-action="zoom"]');
const infoBackdrop = $("info-backdrop");

const DEFAULT_TITLE = viewTitle.textContent;

// ============================================================
//  Art style
//  "regular": Universe Sandbox renders, Info shows physical stats.
//  "fnf":     the FNF drawings (eyes, hands, accessories), Info shows
//             the biography from bios.js.
// ============================================================
const styleBtn = $("style-btn");
let artStyle = "regular";
try {
  if (localStorage.getItem("artStyle") === "fnf") artStyle = "fnf";
} catch {}

const isFnf = () => artStyle === "fnf";

function updateStyleButton() {
  styleBtn.textContent = isFnf() ? "Change to regular style" : "Change to FNF style";
}

styleBtn.addEventListener("click", () => {
  artStyle = isFnf() ? "regular" : "fnf";
  try {
    localStorage.setItem("artStyle", artStyle);
  } catch {}
  updateStyleButton();
  render(current);
});

// ============================================================
//  Systems
//  Aurvandill's tree is in system.js, the others' in other-systems.js.
// ============================================================
const SYSTEM_TREES = { Aurvandill: { roots: SYSTEM, separation: STAR_SEPARATION }, ...OTHER_SYSTEMS };
const SYSTEMS = Object.keys(SYSTEM_TREES);
let activeSystem = "Aurvandill";
try {
  const saved = localStorage.getItem("chartSystem");
  if (SYSTEMS.includes(saved)) activeSystem = saved;
} catch {}

function setSystem(name) {
  activeSystem = name;
  try {
    localStorage.setItem("chartSystem", name);
  } catch {}
}

function systemTabs() {
  const tabs = el("nav", "system-tabs");
  tabs.setAttribute("aria-label", "Choose a system");
  SYSTEMS.forEach((name) => {
    const tab = el("button", "system-tab", name);
    if (name === activeSystem) {
      tab.classList.add("active");
      tab.setAttribute("aria-current", "true");
    }
    tab.addEventListener("click", () => {
      if (name === activeSystem) return;
      setSystem(name);
      render(null);
    });
    tabs.append(tab);
  });
  return tabs;
}

// ============================================================
//  Tree
// ============================================================
// Every node: { id, kind: "body" | "group", body, style, label, children, parent, system }
const NODES = {};

function buildNode(spec, parent, system) {
  if (typeof spec === "string") spec = { body: spec };
  const node = spec.group
    ? { id: spec.group, kind: "group", style: spec.style, label: spec.label, parent, system }
    : { id: spec.body, kind: "body", body: BODIES[spec.body], parent, system };
  if (node.kind === "body" && !node.body) throw new Error(`Unknown body "${spec.body}"`);
  if (NODES[node.id]) throw new Error(`"${node.id}" is in the chart twice`);
  node.children = (spec.children || spec.members || []).map((c) => buildNode(c, node, system));
  NODES[node.id] = node;
  return node;
}

// The top-level objects (stars) of each system.
const ROOTS = Object.fromEntries(
  SYSTEMS.map((name) => [name, SYSTEM_TREES[name].roots.map((spec) => buildNode(spec, null, name))])
);

const nodeName = (node) => (node.kind === "body" ? node.body.name : node.label);
const hasView = (node) => node.kind === "group" || node.children.length > 0;

// The view you get back to from `node` (null = the two-star overview).
function viewParent(node) {
  let p = node.parent;
  while (p && !hasView(p)) p = p.parent;
  return p;
}

// ============================================================
//  Small DOM helpers
// ============================================================
function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

function place(e, x, y) {
  e.style.left = `${x}px`;
  e.style.top = `${y}px`;
  return e;
}

// Map size in px for an object, from its real radius (compressed so that
// both gas giants and 2 km moonlets stay visible and clickable).
function displaySize(body) {
  if (!body.radiusKm) return 26; // departed moons (system.js) have no measurements
  return Math.round(Math.min(90, Math.max(14, 6 * Math.pow(body.radiusKm, 0.25))));
}

// The picture of an object, not clickable.
function bodyVisual(node, size, tag = "div") {
  const b = node.body;
  const v = el(tag, "body");
  if (b.departed) v.classList.add("departed");
  v.style.setProperty("--size", typeof size === "number" ? `${size}px` : size);
  if (isFnf()) {
    v.classList.add("fnf");
    v.innerHTML = fnfMarkup(node.id);
  } else if (b.color) {
    v.classList.add("star");
    if (b.className) v.classList.add(b.className);
    v.style.setProperty("--color", b.color);
  } else {
    const markup = iconMarkup(node.id, b);
    v.classList.add(markup.startsWith("<svg") ? "has-svg" : "has-img");
    v.innerHTML = markup;
  }
  return v;
}

// A clickable object that opens the Info / Zoom in menu.
function bodyButton(node, size) {
  const btn = bodyVisual(node, size, "button");
  btn.classList.add("clickable");
  btn.setAttribute("aria-label", node.body.name);
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openMenu(node, btn);
  });
  return btn;
}

const fnfMarkup = (id) => `<img src="images/fnf/${id}.png" alt="" draggable="false">`;

// Whether the picture reaches well past the object's circle (a ring, or the
// hands and accessories of an FNF drawing), so labels and neighbours need room.
function isWide(node) {
  return node.kind === "body" && (isFnf() || !!(FEATURES[node.id] || {}).ring);
}

// ============================================================
//  Views
// ============================================================
let current = null; // node being viewed; null = overview

function render(node) {
  if (node && node.system !== activeSystem) setSystem(node.system);
  current = node;
  stage.innerHTML = "";
  stage.className = "stage";

  if (!node) renderOverview();
  else if (node.kind === "body" || node.style === "arrow") renderTrack(node);
  else if (node.style === "binary") renderBinary(node);
  else renderRow(node);

  const trail = [];
  for (let n = node; n; n = viewParent(n)) trail.unshift(nodeName(n));
  const overviewTitle = activeSystem === "Aurvandill" ? DEFAULT_TITLE : `${activeSystem} System`;
  viewTitle.textContent = trail.length ? trail.join(" › ") : overviewTitle;
  backBtn.hidden = !node;
  styleBtn.hidden = !!node;
  stage.classList.toggle("fnf-style", isFnf());
}

// ---------- Overview: the two stars ----------
function renderOverview() {
  stage.classList.add("centered", "has-tabs");
  stage.append(systemTabs());
  const row = el("div", "star-row");
  ROOTS[activeSystem].forEach((root, i) => {
    if (i > 0) row.append(separation(SYSTEM_TREES[activeSystem].separation));
    const wrap = el("div", "body-wrap");
    wrap.append(bodyButton(root, root.body.size), el("div", "body-label", root.body.name), el("div", "body-sub", root.body.type));
    row.append(wrap);
  });
  stage.append(row, el("p", "hint", activeSystem === "Ugur" ? "Click Ugur to explore" : "Click a star to explore"));
}

// A dashed line between two objects, with the distance in the middle when known.
function separation(text) {
  const sep = el("div", "separation");
  sep.append(el("span", "separation-line"));
  if (text) sep.append(el("span", "separation-label", text), el("span", "separation-line"));
  return sep;
}

// ---------- Track: a body with everything orbiting it, left to right ----------
function renderTrack(node) {
  const scroller = el("div", "track-scroll");
  const track = el("div", "track");
  scroller.append(track);
  stage.append(scroller);

  const H = scroller.clientHeight;
  const cy = H / 2;
  const isDwarfMap = node.kind === "group";
  const primary = isDwarfMap ? NODES.aurvandill : node;
  const pb = primary.body;

  // Aurvandill is drawn huge and cut off at the left edge, like the system drawing.
  let heroSize, cx;
  if (primary.id === "aurvandill") {
    const W0 = scroller.clientWidth;
    heroSize = isDwarfMap ? Math.min(H * 0.5, 380, W0 * 0.6) : Math.min(H * 0.95, 760, W0 * 1.1);
    cx = -heroSize * (isDwarfMap ? 0.32 : 0.2);
  } else {
    heroSize = pb.color ? 90 : 130;
    cx = 60 + heroSize / 2;
  }

  // Pass 1: each item's orbit radius (r) and vertical offset (dy) from the primary.
  const items = node.children.map((child) => ({ node: child, ...measure(child) }));
  const sparse = items.length <= 3;
  let r = heroSize / 2 + (sparse ? 150 : primary.id === "aurvandill" && !isDwarfMap ? 80 : 90);
  let prevW = 0;
  let flip = -1;
  items.forEach((it, i) => {
    if (i > 0) r += Math.max(it.kind === "belt" ? 95 : sparse ? 170 : 115, (prevW + it.w) / 2 + 50);
    prevW = it.w;
    it.r = r;
    it.dy = it.kind === "belt" || it.kind === "arrow" ? 0 : (flip = -flip) * H * 0.13;
    it.rel = Math.sqrt(Math.max(0, r * r - it.dy * it.dy));
  });
  const last = items[items.length - 1];
  const extent = last ? last.rel + (last.kind === "arrow" ? 180 : last.w / 2) : heroSize / 2;

  // Small systems are centred on screen instead of hugging the left edge.
  if (primary.id !== "aurvandill") {
    const span = heroSize / 2 + extent;
    cx = Math.max(cx, (scroller.clientWidth - span) / 2 + heroSize / 2);
  }

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.classList.add("track-svg");
  track.append(svg);

  const hero = bodyButton(primary, heroSize);
  hero.classList.add("hero");
  track.append(place(hero, cx - heroSize / 2, cy - heroSize / 2));
  if (primary.id !== "aurvandill") {
    const l = place(el("div", "map-label hero-label", pb.name), cx, cy + heroSize / 2 * (isWide(primary) ? 1.5 : 1) + 10);
    track.append(l);
  }

  // Pass 2: place everything.
  const circles = [];
  items.forEach((it) => {
    const { r, dy } = it;
    const x = cx + it.rel;
    const y = cy + dy;
    it.x = x;

    if (it.kind === "belt") {
      circles.push({ r, belt: it.node });
      const lab = el("button", "belt-label", it.node.label);
      lab.dataset.belt = it.node.id;
      lab.addEventListener("click", () => go(it.node));
      track.append(place(lab, cx + Math.sqrt(Math.max(0, r * r - (H * 0.36) ** 2)), cy - H * 0.36));
    } else if (it.kind === "arrow") {
      const btn = el("button", "arrow-btn");
      btn.append(el("span", "", it.node.label), el("span", "arrow-glyph", "→"));
      btn.addEventListener("click", () => go(it.node));
      track.append(place(btn, x - 20, y));
      it.x = x + 160;
    } else if (it.kind === "cluster") {
      circles.push({ r });
      const box = clusterBox(it.node);
      track.append(place(box, x, y));
      track.append(place(el("div", "map-label", it.node.label), x, y + it.h / 2 + 8));
    } else {
      circles.push({ r });
      const d = it.size;
      track.append(place(bodyButton(it.node, d), x - d / 2, y - d / 2));
      track.append(place(el("div", "map-label", it.node.body.name), x, y + (d / 2) * (isWide(it.node) ? 1.5 : 1) + 6));
    }
  });

  const W = Math.max(scroller.clientWidth, (items.length ? items[items.length - 1].x : cx + heroSize) + 140);
  track.style.width = `${W}px`;
  svg.setAttribute("width", W);
  svg.setAttribute("height", H);

  for (const c of circles) {
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", cx);
    circle.setAttribute("cy", cy);
    circle.setAttribute("r", c.r);
    if (c.belt) {
      circle.classList.add("belt-band");
      circle.dataset.belt = c.belt.id;
      circle.addEventListener("click", () => go(c.belt));
      svg.append(circle);
      svg.append(beltSpeckles(svgNS, cx, cy, c.r, H));
    } else {
      circle.classList.add("orbit-line");
      svg.prepend(circle);
    }
  }
  // Hovering a belt's label lights up its band and vice versa.
  track.querySelectorAll("[data-belt]").forEach((e) => {
    const all = track.querySelectorAll(`[data-belt="${e.dataset.belt}"]`);
    e.addEventListener("mouseenter", () => all.forEach((a) => a.classList.add("lit")));
    e.addEventListener("mouseleave", () => all.forEach((a) => a.classList.remove("lit")));
  });

  // Mouse wheel scrolls sideways.
  scroller.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });

  if (W > scroller.clientWidth + 10) stage.append(el("p", "hint hint-fixed", "Scroll sideways to see more →"));
}

// Width/height an item needs on the track.
function measure(node) {
  if (node.kind === "body") {
    const size = displaySize(node.body);
    return { kind: "body", size, w: size * (isWide(node) ? 1.6 : 1), h: size };
  }
  if (node.style === "belt") return { kind: "belt", w: 56 };
  if (node.style === "arrow") return { kind: "arrow", w: 150 };
  const sizes = node.children.map((c) => miniSize(c));
  return { kind: "cluster", w: sizes.reduce((a, b) => a + b, 0) + 14 * (sizes.length - 1) + 36, h: Math.max(...sizes) + 30 };
}

const miniSize = (node) => Math.max(18, Math.round(displaySize(node.body) * (isWide(node) ? 0.8 : 1)));

// A dashed box with small pictures of its members; opens the group's view.
function clusterBox(group) {
  const box = el("button", "cluster");
  box.setAttribute("aria-label", group.label);
  for (const m of group.children) box.append(bodyVisual(m, miniSize(m)));
  box.addEventListener("click", () => go(group));
  return box;
}

// Little rocks scattered along a belt band.
function beltSpeckles(svgNS, cx, cy, r, H) {
  const g = document.createElementNS(svgNS, "g");
  g.classList.add("belt-speckles");
  let seed = Math.round(r);
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 70; i++) {
    const y = (rand() - 0.5) * H;
    const rr = r + (rand() - 0.5) * 44;
    const x = cx + Math.sqrt(Math.max(0, rr * rr - y * y));
    const dot = document.createElementNS(svgNS, "circle");
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", cy + y);
    dot.setAttribute("r", 0.6 + rand() * 1.4);
    g.append(dot);
  }
  return g;
}

// ---------- Row: members of a belt or cluster, side by side ----------
function renderRow(group) {
  stage.classList.add("centered");
  if (group.style === "belt") stage.append(el("div", "row-band"));
  const row = el("div", "member-row");
  const maxR = Math.max(...group.children.map((m) => m.body.radiusKm));
  const big = Math.min(130, stage.clientWidth / 4);
  for (const m of group.children) {
    const size = Math.max(40, Math.round(big * Math.sqrt(m.body.radiusKm / maxR)));
    const wrap = el("div", "body-wrap");
    if (isWide(m)) wrap.classList.add("ringed");
    wrap.append(bodyButton(m, size), el("div", "body-label", m.body.name), el("div", "body-sub", m.body.type));
    row.append(wrap);
  }
  stage.append(row, el("p", "hint", "Click an object to explore"));
}

// ---------- Binary: two objects, each shown with its moons ----------
function renderBinary(group) {
  stage.classList.add("centered", "scroll-y");
  const wide = stage.clientWidth > 760;
  const anyMoons = group.children.some((m) => m.children.length);
  const n = group.children.length;
  let S = wide
    ? Math.min((stage.clientWidth - 100 * n) / n, stage.clientHeight - 150, 470)
    : Math.min(stage.clientWidth - 32, 380);
  if (!anyMoons) S = Math.min(S, 260);

  const row = el("div", "binary-row");
  const maxR = Math.max(...group.children.map((m) => m.body.radiusKm));
  group.children.forEach((m, i) => {
    if (i > 0) {
      // the distance only makes sense between exactly two partners
      const sep = (n === 2 && m.body.stats["Binary separation"]) || "";
      row.append(separation(sep && `${(sep.match(/\((.*)\)/) || [, sep])[1]} apart`));
    }
    const pd = Math.max(44, Math.round(S * (anyMoons ? 0.24 : 0.5) * Math.sqrt(m.body.radiusKm / maxR)));
    const wrap = el("div", "body-wrap");
    wrap.append(miniSystem(m, S, pd), el("div", "body-label", m.body.name), el("div", "body-sub", m.body.type));
    row.append(wrap);
  });
  stage.append(row, el("p", "hint", "Click an object to explore"));
}

function miniSystem(node, S, pd) {
  const box = el("div", "mini-system");
  box.style.width = box.style.height = `${S}px`;
  const c = S / 2;
  const n = node.children.length;
  box.append(place(bodyButton(node, pd), c - pd / 2, c - pd / 2));
  const inner = (pd / 2) * (isWide(node) ? 1.9 : 1.35) + 26;
  const outer = S / 2 - 26;
  node.children.forEach((m, k) => {
    const r = n === 1 ? (inner + outer) / 2 : inner + ((outer - inner) * k) / (n - 1);
    const ring = el("div", "orbit");
    ring.style.width = ring.style.height = `${r * 2}px`;
    box.append(place(ring, c, c));
    const a = ((-40 + k * 137.5) * Math.PI) / 180;
    const x = c + r * Math.cos(a);
    const y = c + r * Math.sin(a);
    const d = Math.min(34, displaySize(m.body));
    box.append(place(bodyButton(m, d), x - d / 2, y - d / 2));
    box.append(place(el("div", "map-label small", m.body.name), x, y + d / 2 + 3));
  });
  return box;
}

// ============================================================
//  Popup menu
// ============================================================
let menuTarget = null;

function openMenu(node, anchor) {
  menuTarget = node;
  menuTitle.textContent = node.body.name;
  menuZoom.hidden = !(hasView(node) && node !== current);
  menu.hidden = false;

  // Anchor to the visible part of the object (Aurvandill can be mostly off-screen).
  const r = anchor.getBoundingClientRect();
  const m = menu.getBoundingClientRect();
  const visLeft = Math.max(r.left, 0);
  const visRight = Math.min(r.right, window.innerWidth);
  let left = (visLeft + visRight) / 2 - m.width / 2;
  let top = r.bottom + 12;
  if (top + m.height > window.innerHeight - 8) top = r.top - m.height - 12;
  if (top < 8) top = r.top + r.height / 2 - m.height / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - m.width - 8));
  top = Math.max(8, Math.min(top, window.innerHeight - m.height - 8));
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;

  menu.querySelector("button:not([hidden])").focus({ preventScroll: true });
}

function closeMenu() {
  menu.hidden = true;
  menuTarget = null;
}

menu.addEventListener("click", (e) => {
  e.stopPropagation();
  const action = e.target.dataset.action;
  if (!action || !menuTarget) return;
  const target = menuTarget;
  closeMenu();
  if (action === "info") showInfo(target);
  if (action === "zoom") go(target);
});

document.addEventListener("click", closeMenu);

// ============================================================
//  Info panel
// ============================================================
function showInfo(node) {
  const b = node.body;
  $("info-name").textContent = b.name;
  $("info-type").textContent = b.type || "";
  const seClass = (typeof SE_CLASSES !== "undefined" && SE_CLASSES[node.id]) || MOON_CLASSES[node.id];
  $("info-class").textContent = seClass ? `SpaceEngine class: ${seClass}` : "";
  $("info-class").hidden = !seClass;
  $("info-desc").textContent = b.description || "";

  const swatch = $("info-swatch");
  const plainStar = b.color && !isFnf();
  swatch.innerHTML = isFnf() ? fnfMarkup(node.id) : b.color ? "" : iconMarkup(node.id, b);
  swatch.classList.toggle("departed", !!b.departed);
  swatch.style.background = plainStar ? b.color : "none";
  swatch.style.boxShadow = plainStar ? `0 0 18px ${b.color}` : "none";

  const stats = $("info-stats");
  stats.innerHTML = "";
  const bioBox = $("info-bio");
  bioBox.innerHTML = "";
  stats.classList.toggle("bio", isFnf());
  if (isFnf()) {
    // FNF style shows the biography instead of physical stats.
    const bio = BIOS[node.id];
    $("info-desc").textContent = bio ? "" : b.departed ? b.description : "Biography coming soon.";
    if (bio) renderBio(bio, stats, bioBox);
  } else {
    for (const [k, v] of Object.entries(b.stats || {})) {
      stats.append(el("dt", "", k), el("dd", "", v));
    }
  }

  infoBackdrop.hidden = false;
  $("info-close").focus();
}

function renderBio(bio, stats, box) {
  for (const [label, key] of [["Pronunciation", "pronunciation"], ["Gender", "gender"], ["Personality", "personality"], ["Microphone", "microphone"], ["Aliases", "aliases"]]) {
    if (bio[key]) stats.append(el("dt", "", label), el("dd", "", bio[key]));
  }
  if (bio.relationships && bio.relationships.length) {
    const ul = el("ul", "relationships");
    for (const r of bio.relationships) {
      // "Kalulu & Koyo (Moons)" -> name, then the role in grey
      const m = r.match(/^(.*?)\s*\(([^()]*)\)$/);
      const li = el("li", "", m ? m[1] : r);
      if (m) li.append(" ", el("span", "role", m[2]));
      ul.append(li);
    }
    box.append(el("h3", "", "Relationships"), ul);
  }
  if (bio.trivia && bio.trivia.length) {
    const list = (items) => {
      const ul = el("ul");
      for (const t of items) {
        const li = el("li", "", t.text);
        if (t.details.length) li.append(list(t.details));
        ul.append(li);
      }
      return ul;
    };
    box.append(el("h3", "", "Trivia"), list(bio.trivia));
  }
}

function closeInfo() {
  infoBackdrop.hidden = true;
}

$("info-close").addEventListener("click", closeInfo);
infoBackdrop.addEventListener("click", (e) => {
  if (e.target === infoBackdrop) closeInfo();
});

// ============================================================
//  Navigation (the URL hash holds the current view, so the browser
//  Back button and shared links work)
// ============================================================
function go(node) {
  location.hash = node ? node.id : "";
}

function goBack() {
  if (current) go(viewParent(current));
}

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!infoBackdrop.hidden) closeInfo();
  else if (!menu.hidden) closeMenu();
  else goBack();
});
backBtn.addEventListener("click", goBack);

let routeToken = 0;

function route(animate = true) {
  closeMenu();
  closeInfo();
  const node = NODES[decodeURIComponent(location.hash.slice(1))];
  const target = node && hasView(node) ? node : null;
  const token = ++routeToken;
  if (!animate) return render(target);

  stage.classList.add("leaving");
  setTimeout(() => {
    if (token !== routeToken) return;
    render(target);
    stage.classList.add("entering");
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove("entering")));
  }, 220);
}

window.addEventListener("hashchange", () => route());

let resizeTimer;
window.addEventListener("resize", () => {
  closeMenu();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => render(current), 150);
});

// ============================================================
//  Background starfield
// ============================================================
const canvas = $("starfield");
const ctx = canvas.getContext("2d");
let bgStars = [];

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.floor((innerWidth * innerHeight) / 2500);
  bgStars = Array.from({ length: count }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.2 + 0.2,
    a: Math.random() * 0.6 + 0.2,
    tw: Math.random() * 0.02 + 0.005,
    p: Math.random() * Math.PI * 2,
  }));
}

function drawStars(t = 0) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const s of bgStars) {
    const alpha = s.a + Math.sin(t * s.tw * 0.1 + s.p) * 0.2;
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0, alpha)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(drawStars);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawStars();

// ============================================================
//  Start
// ============================================================
updateStyleButton();
route(false);
