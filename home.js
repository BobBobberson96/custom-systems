// Twinkling background starfield (same look as the chart page)
const canvas = document.getElementById("starfield");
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

addEventListener("resize", resizeCanvas);
resizeCanvas();
requestAnimationFrame(drawStars);

// ---------- Scroll memory ----------
// Pages with a list and a page per item (#<id>): Dialogue, FAQ, Surface Maps,
// Timeline. Coming back to the list returns you to where you were on it;
// an item's page opens at the top. Each page's route() calls this after drawing.
const listScroll = { hash: null, y: 0 };
addEventListener("scroll", () => {
  // only remembered while the list is showing (the address still matches it)
  if (listScroll.hash !== null && location.hash === listScroll.hash) listScroll.y = scrollY;
}, { passive: true });

function scrollAfterRoute(isList) {
  listScroll.hash = isList ? location.hash : null;
  scrollTo(0, isList ? listScroll.y : 0);
}

// ---------- Part subtitles ----------
// Each Part of the mod has a subtitle, like Pluto's Reprisal's: partTitle("Part 1") -> "Part 1: Planets".
const PART_SUBTITLES = {
  "Part 1": "Planets",
  "Part 2": "Moons",
  "Part 3": "Minor Objects",
  "Part 4": "Unexpected Visitors",
  "Part 5": "Across Orion",
};
const partTitle = (part) => (PART_SUBTITLES[part] ? `${part}: ${PART_SUBTITLES[part]}` : part);
