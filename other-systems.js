// ============================================================
//  OTHER SYSTEMS — the systems Cheimon visits in Part 5, shown as
//  tabs on the chart and listed on the Surface Maps page.
//  Their objects' stats come from bodies.js (Universe Sandbox, via
//  tools/import_sandbox.py) like Aurvandill's; this file only adds
//  how the stars are drawn and the tree of what orbits what.
//  Planets are listed innermost first.
// ============================================================

// size: how big each star is drawn on its system's overview.
Object.assign(BODIES.agneya, { size: "clamp(90px, 18vw, 150px)" });
Object.assign(BODIES.uru, { size: "clamp(65px, 13vw, 110px)" });
Object.assign(BODIES.marici, { size: "clamp(130px, 26vw, 220px)" });
Object.assign(BODIES.anjea, { size: "clamp(110px, 22vw, 180px)" });
// Universe Sandbox renders the black hole as pure black, so it is drawn by
// the page instead: a black disc in an orange ring, like its FNF drawing.
Object.assign(BODIES.ugur, { size: "clamp(110px, 22vw, 180px)", color: "#ff8a2a", className: "black-hole" });
// the twin giants: Aine (14.4 R☉) a little bigger than her sister Danu (12.2 R☉)
Object.assign(BODIES.danu, { size: "clamp(90px, 18vw, 150px)" });
Object.assign(BODIES.aine, { size: "clamp(100px, 20vw, 170px)" });

// "3.82 AU (571 million km)" -> "≈ 3.82 AU"
const roughly = (dist) => (dist ? `≈ ${dist.replace(/\s*\(.*\)$/, "")}` : "");

// Same tree format as SYSTEM in system.js. `separation` is the label
// between two stars on the overview.
const OTHER_SYSTEMS = {
  "Agneya-Uru": {
    separation: roughly(BODIES.agneya.stats["Binary separation"]),
    roots: [
      {
        body: "agneya",
        children: [
          { body: "bardha", children: ["bolla", "drangue", "dielli", "zana", "hena"] },
          { body: "fatia", children: ["urd", "ker"] },
          "ora",
        ],
      },
      { body: "uru", children: [{ body: "perun", children: ["volos"] }] },
    ],
  },
  Marici: {
    roots: [{ body: "marici", children: ["ishum", { body: "oya", children: ["shango"] }] }],
  },
  Anjea: {
    roots: [{
      body: "anjea",
      children: [
        { body: "asherah", children: ["anat"] }, "gede", "rauni",
        { body: "deng", children: ["garang", "abuk"] },
      ],
    }],
  },
  Ugur: {
    roots: [
      {
        body: "ugur",
        children: [
          {
            // Ursitoare sits between the two: his orbit alternates between them.
            group: "radha-dogoda", label: "Radha-Dogoda", style: "binary",
            members: [
              { body: "radha", children: [{ body: "ushas", children: ["aruna"] }] },
              "ursitoare",
              { body: "dogoda", children: [{ body: "sobek", children: ["khonsu"] }] },
            ],
          },
        ],
      },
    ],
  },
  // the months of the year: Danu is June and her planets January-May; Aine is July and hers August-December
  "Danu-Aine": {
    separation: roughly(BODIES.danu.stats["Binary separation"]),
    roots: [
      {
        body: "danu",
        children: [
          { body: "ostara", children: ["leveret", "crocus"] },
          { body: "eostre", children: ["kolga", "manannan", "nehalennia"] },
          { body: "maia", children: ["arcadia"] },
          "februa",
          { body: "strenua", children: ["robur", "honos", "perseverantia"] },
        ],
      },
      {
        body: "aine",
        children: [
          "elpis", { body: "mabon", children: ["modron", "culhwch"] },
          { body: "lamashtu", children: [{ body: "hasis", departed: true }] }, "phosop",
          { body: "berchta", children: ["holle"] },
        ],
      },
    ],
  },
};
