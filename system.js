// ============================================================
//  SYSTEM LAYOUT — how the objects in bodies.js are arranged.
//
//  bodies.js is generated from Universe Sandbox (tools/import_sandbox.py).
//  This file adds the two stars, the visual extras from the drawings
//  (rings, tails) and the tree of what orbits what.
// ============================================================

// Distance between Aurvandill and Gilean. Chosen to be a realistic wide
// binary: well beyond Aurvandill's outermost object (Ankou, ~220 AU), so
// Gilean doesn't disturb the planets.
const STAR_SEPARATION = "≈ 5,000 AU";

// ---------- Stars ----------
Object.assign(BODIES.aurvandill, {
  color: "#ffd53a",
  className: "star-f",
  size: "clamp(110px, 22vw, 180px)",
  stats: {
    "Spectral class": "F",
    "Companion": "Gilean, " + STAR_SEPARATION + " away",
    ...BODIES.aurvandill.stats,
  },
});

// Gilean's Universe Sandbox file is a placeholder, so it is defined by hand.
BODIES.gilean = {
  name: "Gilean",
  type: "Neutron star",
  color: "#effffe",
  className: "star-neutron",
  size: "clamp(48px, 8vw, 64px)",
  radiusKm: 10, // 20 km across (used by the size comparison)
  stats: {
    "Class": "Neutron star",
    "Radius": "10 km",
    "Diameter": "20 km",
    "Color": "#effffe",
  },
  description:
    "The ultra-dense collapsed core of a massive star, left behind after a supernova.",
};

// ---------- Visual extras from the drawings ----------
// ring: tilt in degrees; rx/ry are the ring's radii where the planet's radius is 34.
// tail: angle in degrees (0 = pointing right, away from the star), length in the same units.
const FEATURES = {
  oizys: { ring: { tilt: 30, color: "#5a5656", front: "#8f8888" }, overlay: "cracks" },
  murugan: { ring: { tilt: 78, rx: 54, ry: 13, color: "#a9a9a9" } },
  patecatl: { ring: { tilt: -10, rx: 62, ry: 13, color: "#8e8a7e", width: 4.5 } },
  geb: { ring: { tilt: -6, rx: 54, ry: 12, color: "#6f6f6f" } },
  renenet: { ring: { tilt: -15, rx: 54, ry: 13, color: "#bdbdbd" } },
  hippolyta: { ring: { tilt: 20, rx: 58, ry: 14, color: "#3c3c3c", width: 3.5 } },
  hylonome: { ring: { tilt: 20, rx: 56, ry: 13, color: "#5c5c5c", width: 3.5 } },
  // the drawn asteroids (asteroids.js): their rings slope about 7° down to the right
  luminara: { ring: { tilt: 7, rx: 58, ry: 10, color: "#8d8d96", width: 3 } },
  xiwangmu: { ring: { tilt: 7, rx: 58, ry: 9, color: "#8d8d96", width: 2.5 } },
  aestuan: { tail: { angle: -55, length: 110, color: "#e9cf9f" } },
  "comet-ashley": { tail: { angle: -8, length: 230, color: "#e6e6e6" } },
  "janets-comet": { tail: { angle: 8, length: 230, color: "#f2f2f2" } },
};

// ---------- Departed moons ----------
// Moons that no longer exist in the present day of the story. They are on the chart (faded, under the planet
// they orbited) and have a FAQ - like asking their spirits - but stay off the pages about present-day objects
// (Sizes, Surface Maps, Timeline, the quiz) and out of SpaceEngine. They have no measurements.
// In the trees they are written { body: "<id>", departed: true }.
const DEPARTED = {
  hemera: {
    name: "Hemera",
    type: "Former moon of Oizys (destroyed)",
    departed: true,
    tint: "#a4a4a4",
    stats: { "Orbited": "Oizys", "Status": "Destroyed: her remains are Oizys’s rings" },
    description: "Hemera was the asteroid Oizys captured while being flung out of Aurvandill’s system. She drifted inside Oizys’s Roche limit and was torn apart; her remains are Oizys’s rings. Named after the Greek goddess of day, a daughter of Nyx like Oizys.",
  },
  hasis: {
    name: "Hasis",
    type: "Former moon of Lamashtu (destroyed)",
    departed: true,
    tint: "#e3e1d5",
    stats: { "Orbited": "Lamashtu", "Status": "Destroyed: killed by Lamashtu at a family get-together" },
    description: "Hasis was Lamashtu’s moon. She killed him at a family get-together and made her microphone from his remains. Named after Atra-Hasis, the hero of the Akkadian flood epic.",
  },
};
Object.assign(BODIES, DEPARTED);

// ---------- What orbits what ----------
// A plain id is a body with nothing orbiting it.
// { body, children } is a body with moons — it gets a "Zoom in" option.
// { group, ... } is a clickable region that opens its own view:
//   style "belt"    — a lighter band across the orbits
//   style "cluster" — a dashed box holding several objects
//   style "binary"  — like cluster, but shows each object with its moons
//   style "arrow"   — an arrow to a separate map
const SYSTEM = [
  {
    body: "aurvandill",
    children: [
      { body: "aestuan", children: ["sethlans"] },
      { body: "murugan", children: ["shiva", "parvati"] },
      { body: "bunzi", children: ["kalulu", "koyo"] },
      { body: "tudigong", children: ["tudi-shen"] },
      "akna",
      {
        group: "asteroid-belt", label: "Asteroid belt", style: "belt",
        members: [
          "coaltrane", "athos", "redrum", "ala", "asase-yaa", "nomhoyi", "ferrari", "geb", "embera",
          { body: "massa", children: ["hundun"] },
        ],
      },
      {
        body: "ocasta",
        children: [
          "kane", "satet", "lono", "shu", "maui", "nanaue", "tawhaki", "renenet", "kanaloa", "kapo",
          "taweret", "skadi", "paliahu", "kupua", "nekhbet", "mafdet", "lilinoe",
        ],
      },
      {
        group: "patecatl-ixtlilton", label: "Patecatl-Ixtlilton", style: "binary",
        members: [
          { body: "patecatl", children: ["cuaxolotl", "mayahuel", "totec", "itzamna", "inanna", "supay", "ixchel", "xochiquetzal"] },
          { body: "ixtlilton", children: ["tezcatlipoca", "xiuhtotontli", { body: "mahakala", children: ["kala"] }, "gula", "panacea", "meditrina"] },
        ],
      },
      { group: "centaurs", label: "Centaurs", style: "cluster", members: ["hippolyta", "hylonome"] },
      {
        group: "outer-belt", label: "Outer belt", style: "belt",
        members: [{ body: "pudicitia", children: ["steamium", "ebisu"] }, "glinta", "luminara", "hastur", "xiwangmu"],
      },
      { body: "cheimon", children: ["hrimthurs", "boreas", "ullr", "morozko", "yukionna", "chione", "pinga", "marzanna", "tuonetar"] },
      {
        group: "dwarves-and-comets", label: "Dwarves and comets", style: "arrow",
        members: [
          "anahita",
          { group: "malina-aulanerk", label: "Malina-Aulanerk", style: "binary", members: ["malina", "aulanerk"] },
          { body: "mawu", children: ["lisa"] },
          "dosojin",
          { body: "tyr", children: ["tyr-i"] },
          { body: "ankou", children: ["donn"] },
          "comet-ashley",
          "janets-comet",
        ],
      },
    ],
  },
  { body: "gilean", children: [{ body: "oizys", children: [{ body: "hemera", departed: true }] }] },
];
