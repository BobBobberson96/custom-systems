// ============================================================
//  Art page: every drawing in art-data.js (tools/import_art.py),
//  grouped by folder, and a viewer to zoom in on one.
//  Viewer: scroll or pinch to zoom, drag to move, double-click to
//  switch between fitting the screen and full size.
// ============================================================

const content = document.getElementById("content");

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

const sectionId = (s, i) => `folder-${i}`;

// ---------- Gallery ----------
const ALL = []; // every drawing, in page order, for previous/next in the viewer

const jump = el("nav", "art-folders");
if (typeof ANIMATIONS !== "undefined" && ANIMATIONS.length) {
  const link = el("a", null, "Animations");
  link.href = "#animations";
  jump.append(link);
}
ART.forEach((section, i) => {
  const link = el("a", section.depth ? "sub" : null, section.folder);
  link.href = `#${sectionId(section, i)}`;
  jump.append(link);
});
content.append(jump);

if (typeof ANIMATIONS !== "undefined" && ANIMATIONS.length) content.append(animationSection());

ART.forEach((section, i) => {
  const box = el("section", "art-section");
  box.id = sectionId(section, i);
  if (section.depth) box.classList.add("sub");
  const head = el(section.depth ? "h3" : "h2", null, section.folder);
  head.append(el("span", "art-count", `${section.items.length}`));
  const grid = el("div", "art-grid");
  for (const item of section.items) {
    const index = ALL.push({ ...item, folder: section.folder }) - 1;
    const card = el("button", "art-card");
    const img = el("img");
    img.src = item.thumb;
    img.alt = item.name;
    img.loading = "lazy";
    // small pixel drawings are enlarged with crisp pixels
    if (Math.max(item.w, item.h) < 200) img.classList.add("pixel");
    card.append(img, el("span", "art-name", item.name));
    card.addEventListener("click", () => openViewer(index));
    grid.append(card);
  }
  if (!section.items.length) grid.append(el("p", "art-empty", "No drawings here yet."));
  box.append(head, grid);
  content.append(box);
});

// ---------- Animations ----------
// Each character's poses from the mod (anim-data.js, tools/import_animations.py),
// one character at a time: pick one from the list or step through them.
function animationSection() {
  const POSE_NAMES = [["idle", "Idle"], ["left", "Left"], ["down", "Down"],
                      ["up", "Up"], ["right", "Right"], ["background", "Background"]];
  const title = (c) => (c.form ? `${c.name} (${c.form})` : c.name);

  const box = el("section", "art-section anim-section");
  box.id = "animations";
  const head = el("h2", null, "Animations");
  head.append(el("span", "art-count", `${ANIMATIONS.length}`));

  const bar = el("div", "anim-bar");
  const prev = el("button", "viewer-btn", "←");
  prev.setAttribute("aria-label", "Previous character");
  const next = el("button", "viewer-btn", "→");
  next.setAttribute("aria-label", "Next character");
  const pick = el("select", "anim-pick");
  pick.setAttribute("aria-label", "Character");
  ANIMATIONS.forEach((c, i) => pick.append(new Option(title(c), i)));
  bar.append(prev, pick, next);

  const grid = el("div", "anim-grid");
  function show(i) {
    i = (i + ANIMATIONS.length) % ANIMATIONS.length;
    pick.value = i;
    const c = ANIMATIONS[i];
    grid.replaceChildren(...POSE_NAMES.map(([key, label]) => {
      const tile = el("figure", "anim-tile");
      if (c.poses[key]) {
        const img = el("img");
        img.src = c.poses[key];
        img.alt = `${title(c)}, ${label.toLowerCase()} pose`;
        tile.append(img);
      } else {
        tile.classList.add("empty");
        tile.append(el("span", "anim-none", "None in the mod"));
      }
      tile.append(el("figcaption", null, label));
      return tile;
    }));
  }
  prev.addEventListener("click", () => show(Number(pick.value) - 1));
  next.addEventListener("click", () => show(Number(pick.value) + 1));
  pick.addEventListener("change", () => show(Number(pick.value)));
  show(0);

  box.append(head, el("p", "anim-note", "Each character's poses, played from the mod's sprite sheets."), bar, grid);
  return box;
}

// ---------- Zoom viewer ----------
const viewer = document.getElementById("viewer");
const stage = document.getElementById("viewer-stage");
const pic = document.getElementById("viewer-img");
const zoomLabel = document.getElementById("zoom-level");

let current = 0;
// the picture's top-left corner on screen (x, y) and its scale (1 = full size)
const view = { x: 0, y: 0, scale: 1 };
let fitScale = 1;

function limits() {
  // from half the fitted size up to 8× full size (more for tiny drawings)
  return { min: Math.min(fitScale, 1) * 0.5, max: Math.max(8, fitScale * 4) };
}

function apply() {
  pic.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
  pic.classList.toggle("pixel", view.scale > 2);
  zoomLabel.textContent = `${Math.round(view.scale * 100)}%`;
}

// Keep some of the picture on screen so it can't be lost off the edge.
function clamp() {
  const r = stage.getBoundingClientRect();
  const item = ALL[current];
  const w = item.w * view.scale, h = item.h * view.scale;
  const keep = 80;
  view.x = Math.min(r.width - keep, Math.max(keep - w, view.x));
  view.y = Math.min(r.height - keep, Math.max(keep - h, view.y));
}

function fit() {
  const r = stage.getBoundingClientRect();
  const item = ALL[current];
  fitScale = Math.min((r.width * 0.92) / item.w, (r.height * 0.8) / item.h, 8);
  view.scale = fitScale;
  view.x = (r.width - item.w * view.scale) / 2;
  view.y = (r.height - item.h * view.scale) / 2;
  apply();
}

// Zoom to `scale`, keeping the point (px, py) of the screen where it is.
function zoomTo(scale, px, py) {
  const r = stage.getBoundingClientRect();
  if (px == null) { px = r.width / 2; py = r.height / 2; }
  const { min, max } = limits();
  scale = Math.min(max, Math.max(min, scale));
  const k = scale / view.scale;
  view.x = px - (px - view.x) * k;
  view.y = py - (py - view.y) * k;
  view.scale = scale;
  clamp();
  apply();
}

function show(index) {
  current = (index + ALL.length) % ALL.length;
  const item = ALL[current];
  pic.style.width = `${item.w}px`;
  pic.style.height = `${item.h}px`;
  pic.src = item.thumb; // shown at once, replaced when the full picture has loaded
  const full = new Image();
  full.onload = () => { if (ALL[current] === item) pic.src = item.full; };
  full.src = item.full;
  document.getElementById("viewer-name").textContent = item.name;
  document.getElementById("viewer-folder").textContent = `${item.folder} · ${current + 1} of ${ALL.length}`;
  fit();
}

function openViewer(index) {
  viewer.hidden = false;
  document.body.classList.add("viewing");
  show(index);
}

function closeViewer() {
  viewer.hidden = true;
  document.body.classList.remove("viewing");
}

document.getElementById("viewer-close").addEventListener("click", closeViewer);
document.getElementById("viewer-prev").addEventListener("click", () => show(current - 1));
document.getElementById("viewer-next").addEventListener("click", () => show(current + 1));
document.getElementById("zoom-in").addEventListener("click", () => zoomTo(view.scale * 1.5));
document.getElementById("zoom-out").addEventListener("click", () => zoomTo(view.scale / 1.5));
document.getElementById("zoom-fit").addEventListener("click", fit);
document.getElementById("zoom-full").addEventListener("click", () => zoomTo(1));

addEventListener("keydown", (e) => {
  if (viewer.hidden) return;
  if (e.key === "Escape") closeViewer();
  else if (e.key === "ArrowRight") show(current + 1);
  else if (e.key === "ArrowLeft") show(current - 1);
  else if (e.key === "+" || e.key === "=") zoomTo(view.scale * 1.5);
  else if (e.key === "-") zoomTo(view.scale / 1.5);
  else if (e.key === "0") fit();
  else return;
  e.preventDefault();
});

addEventListener("resize", () => { if (!viewer.hidden) fit(); });

// scroll wheel: zoom towards the pointer
stage.addEventListener("wheel", (e) => {
  e.preventDefault();
  const r = stage.getBoundingClientRect();
  zoomTo(view.scale * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
}, { passive: false });

// double-click: full size at that spot, or back to fitting the screen
stage.addEventListener("dblclick", (e) => {
  const r = stage.getBoundingClientRect();
  if (Math.abs(view.scale - fitScale) < 0.001) zoomTo(Math.max(1, fitScale * 2.5), e.clientX - r.left, e.clientY - r.top);
  else fit();
});

// drag with one pointer to move; two pointers (touch) pinch to zoom
const pointers = new Map();
let pinch = null;

stage.addEventListener("pointerdown", (e) => {
  stage.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  pinch = null;
  stage.classList.add("dragging");
});

stage.addEventListener("pointermove", (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const prev = { ...p };
  p.x = e.clientX;
  p.y = e.clientY;
  if (pointers.size === 1) {
    view.x += p.x - prev.x;
    view.y += p.y - prev.y;
    clamp();
    apply();
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    const r = stage.getBoundingClientRect();
    const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
    if (pinch) zoomTo(view.scale * (dist / pinch), mx, my);
    pinch = dist;
  }
});

function release(e) {
  pointers.delete(e.pointerId);
  pinch = null;
  if (!pointers.size) stage.classList.remove("dragging");
}
stage.addEventListener("pointerup", release);
stage.addEventListener("pointercancel", release);
