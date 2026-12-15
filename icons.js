// ============================================================
//  Icons (Universe Sandbox render + rings/tails from the drawings).
//  Shared by chart.html and the object pages (timeline.html, faq.html, maps.html).
// ============================================================
const OVERLAYS = {
  // Cracks from Misc FNF Drawings/OizysMisc.png
  cracks: (u) => `
    <defs><clipPath id="clip${u}"><circle r="34"/></clipPath></defs>
    <g clip-path="url(#clip${u})" fill="none" stroke="#2a1b1b" stroke-width="1.1"
       stroke-linecap="round" stroke-linejoin="round" opacity="0.6">
      <path d="M -6 -33 L -2 -26 L 5 -24 L 9 -17 L 17 -15 L 21 -8"/>
      <path d="M 5 -24 L 12 -28 L 19 -26 L 25 -29"/>
      <path d="M 17 -15 L 24 -18 L 31 -14"/>
      <path d="M -31 -12 L -24 -9 L -21 -2 L -25 4"/>
      <path d="M -24 -9 L -18 -14"/>
      <path d="M 22 10 L 27 15 L 33 13"/>
      <path d="M -10 22 L -5 27 L 1 26"/>
    </g>`,
};

let svgUid = 0;

function iconMarkup(id, body) {
  const f = FEATURES[id] || {};
  if (body.image && !f.ring && !f.tail && !f.overlay) {
    return `<img src="${body.image}" alt="" draggable="false">`;
  }
  const u = ++svgUid;
  let back = "", front = "", tail = "", defs = "";
  if (f.ring) {
    const { tilt = 0, rx = 55, ry = 15, color = "#777", width = 3, front: frontColor } = f.ring;
    back = `<g transform="rotate(${tilt})"><path d="M ${-rx} 0 A ${rx} ${ry} 0 0 1 ${rx} 0"
      fill="none" stroke="${color}" stroke-width="${width}" opacity="0.8"/></g>`;
    front = `<g transform="rotate(${tilt})"><path d="M ${rx} 0 A ${rx} ${ry} 0 0 1 ${-rx} 0"
      fill="none" stroke="${frontColor || color}" stroke-width="${width}"/></g>`;
  }
  if (f.tail) {
    const { angle = 0, length = 150, color = "#fff" } = f.tail;
    tail = `<defs><linearGradient id="tail${u}">
        <stop offset="0" stop-color="${color}" stop-opacity="0.7"/>
        <stop offset="1" stop-color="${color}" stop-opacity="0"/>
      </linearGradient></defs>
      <g transform="rotate(${angle})"><path d="M 0 -26 Q ${length * 0.45} -22 ${length} -5
        L ${length} 5 Q ${length * 0.45} 22 0 26 Z" fill="url(#tail${u})"/></g>`;
  }
  let core;
  if (body.image) {
    core = `<image href="${body.image}" x="-34" y="-34" width="68" height="68"/>`;
  } else {
    // the objects from moons.js and asteroids.js have no Universe Sandbox render: a plain shaded sphere in the
    // drawing's colour
    defs = `<defs><radialGradient id="sphere${u}" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stop-color="#fff" stop-opacity="0.45"/>
        <stop offset="0.35" stop-color="${body.tint}"/>
        <stop offset="1" stop-color="#000" stop-opacity="0.55"/>
      </radialGradient></defs>`;
    core = `<circle r="34" fill="${body.tint}"/><circle r="34" fill="url(#sphere${u})"/>`;
  }
  const overlay = f.overlay ? OVERLAYS[f.overlay](u) : "";
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true">${defs}${tail}${back}${core}${overlay}${front}</svg>`;
}

