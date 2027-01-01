// ============================================================
//  Songs page: a button for each song, grouped by part (in the
//  order of dialogues.js), and each song at dialogue.html#<id>:
//  its music from the mod (songs.js) and its dialogue, with the
//  speaker's pose beside every line.
// ============================================================

const content = document.getElementById("content");
const backBtn = document.getElementById("back-btn");
const viewTitle = document.getElementById("view-title");

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

// The creator's favourite song, played in the mod (by Botplay), at the top of the list.
function featured() {
  const d = DIALOGUES.find((x) => x.id === "perapsis");
  const section = el("section", "part featured");
  section.append(el("h2", "part-title", `Creator's favorite song: ${d.name}`));
  const video = el("video", "song-gameplay");
  video.src = "videos/perapsis.mp4";
  video.controls = true;
  video.preload = "none";
  const stage = typeof MOD_ART !== "undefined" && MOD_ART.stages[d.id];
  if (stage) video.poster = stage;
  const more = el("a", "prompt-btn", `${d.name}: music and dialogue`);
  more.href = `#${d.id}`;
  section.append(video, more);
  return section;
}

function renderList() {
  viewTitle.textContent = "Songs";
  document.title = "Songs";
  backBtn.hidden = true;
  // one group of buttons per part of the story, in the order of dialogues.js
  const groups = [];
  for (const d of DIALOGUES) {
    let group = groups.find((g) => g.part === d.part);
    if (!group) groups.push((group = { part: d.part, songs: [] }));
    group.songs.push(d);
  }
  const sections = groups.map(({ part, songs }) => {
    const section = el("section", "part");
    if (part) section.append(el("h2", "part-title", partTitle(part)));
    // the story songs, then the part's Freeplay-only songs in a row of their own
    for (const fp of [false, true]) {
      const mine = songs.filter((d) => !!d.freeplay === fp);
      if (!mine.length) continue;
      if (fp) section.append(el("h3", "freeplay-title", "Freeplay"));
      const list = el("nav", "prompt-list");
      for (const d of mine) {
        const a = el("a", "prompt-btn", d.name);
        a.href = `#${d.id}`;
        list.append(a);
      }
      section.append(list);
    }
    return section;
  });
  content.replaceChildren(featured(), ...sections);
  if (typeof SPECIAL_NOTES !== "undefined") content.append(specialNotes());
  if (typeof MOD_UI !== "undefined") content.append(modLook());
}

// ---------- Special notes (notes.js, tools/import_notes.py) ----------
// A summary of the mod's special notes and what they do, under the song list.
function specialNotes() {
  const section = el("section", "part notes-summary");
  section.id = "special-notes";
  section.append(el("h2", "part-title", "Special notes"));
  const list = el("div", "note-list");
  for (const n of SPECIAL_NOTES) {
    const card = el("article", "note-card");
    const art = el("div", "note-art");
    if (n.image) {
      const img = el("img");
      img.src = n.image;
      img.alt = "";
      img.loading = "lazy";
      art.append(img);
    } else {
      art.classList.add(`note-art-${n.id}`);
      art.append(el("span", null, n.kind === "prompt" ? "SPACE" : "✕"));
    }
    const body = el("div", "note-body");
    const head = el("div", "note-head");
    head.append(el("h3", "note-name", n.name), el("span", `note-rule rule-${n.rule.toLowerCase().replace(/\W+/g, "-")}`, n.rule));
    body.append(head, el("p", "note-what", n.what));
    const used = n.songs.map((id) => DIALOGUES.find((d) => d.id === id)).filter(Boolean);
    if (used.length) {
      const songs = el("p", "note-songs");
      songs.append(el("span", "note-songs-label", "In: "));
      used.forEach((d, i) => {
        const a = el("a", null, d.name);
        a.href = `#${d.id}`;
        songs.append(a);
        if (i < used.length - 1) songs.append(", ");
      });
      body.append(songs);
    }
    card.append(art, body);
    list.append(card);
  }
  section.append(list);
  return section;
}

// ---------- Look and sound (ui.js, tools/import_ui.py) ----------
// The mod's own interface, sounds and singer-coloured notes, under the special notes.
function modLook() {
  const section = el("section", "part notes-summary");
  section.id = "look-and-sound";
  section.append(el("h2", "part-title", "Look and sound"));
  const list = el("div", "note-list");
  for (const u of MOD_UI) {
    const card = el("article", "note-card ui-card");
    const body = el("div", "note-body");
    body.append(el("h3", "note-name", u.name), el("p", "note-what", u.what));
    card.append(body);
    if (u.image) {
      const img = el("img", "ui-art");
      img.src = u.image;
      img.alt = "";
      img.loading = "lazy";
      card.append(img);
    }
    list.append(card);
  }
  section.append(list);
  return section;
}

function renderDialogue(d) {
  viewTitle.textContent = d.name;
  document.title = `${d.name} — Songs`;
  backBtn.hidden = false;

  const head = el("div", "prompt-head");
  // the song's background in the mod (mod-art.js, tools/import_mod_art.py)
  const stage = typeof MOD_ART !== "undefined" && MOD_ART.stages[d.id];
  if (stage) {
    const bg = el("img", "song-stage");
    bg.src = stage;
    bg.alt = `${d.name}'s background in the mod`;
    head.append(bg);
  }
  if (d.part) head.append(el("p", "prompt-part", d.freeplay ? `${partTitle(d.part)} · Freeplay` : partTitle(d.part)));
  head.append(el("h2", "prompt-title", d.name));
  if (d.matchup) head.append(el("p", "matchup", d.matchup));
  head.append(musicPlayer(d));
  if (d.freeplay && !d.lines.length) {
    // most Freeplay-only songs have no dialogue (Part 3's do: it plays in Freeplay)
    content.replaceChildren(head, el("p", "freeplay-note",
      "A Freeplay-only song: it's played from the Freeplay menu, never in Story Mode, so it has no dialogue."));
    content.append(songNav(d));
    return;
  }
  content.replaceChildren(head, el("h3", "ending-title", "Dialogue"), dialogueBox(d.lines));
  if (d.ending) content.append(el("h3", "ending-title", "Ending"), dialogueBox(d.ending));
  content.append(songNav(d));
}

// ---------- The song's music ----------
// One <audio> for the page, so leaving a song (or opening another) stops it.
const audio = new Audio();
audio.preload = "metadata";

const clock = (s) => {
  if (!isFinite(s)) s = 0;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

function musicPlayer(d) {
  audio.pause();
  const music = typeof SONG_MUSIC !== "undefined" && SONG_MUSIC[d.id];
  const box = el("div", "music");
  if (!music) {
    box.classList.add("none");
    box.append(el("span", "music-none", "This song's music isn't made yet."));
    return box;
  }
  audio.src = music.src;
  const btn = el("button", "music-btn");
  // Full song (with the vocals) or the instrumental alone
  const mode = el("div", "music-mode");
  mode.setAttribute("role", "group");
  mode.setAttribute("aria-label", "Version");
  const versions = [["Full song", music.src], ["Instrumental", music.inst]].filter(([, src]) => src);
  const modeBtns = versions.map(([label, src]) => {
    const b = el("button", null, label);
    b.type = "button";
    b.addEventListener("click", () => {
      if (audio.src.endsWith(src)) return;
      const at = audio.currentTime, wasPlaying = !audio.paused;
      audio.src = src;
      audio.currentTime = at;
      if (wasPlaying) audio.play();
      showMode();
    });
    return b;
  });
  const showMode = () => modeBtns.forEach((b, i) => b.setAttribute("aria-pressed", audio.src.endsWith(versions[i][1])));
  mode.append(...modeBtns);
  showMode();
  btn.type = "button";
  const bar = el("input", "music-bar");
  bar.type = "range";
  bar.min = 0;
  bar.max = music.seconds;
  bar.step = 0.1;
  bar.value = 0;
  bar.setAttribute("aria-label", "Position in the song");
  const time = el("span", "music-time");
  const vol = el("input", "music-vol");
  vol.type = "range";
  vol.min = 0;
  vol.max = 1;
  vol.step = 0.05;
  vol.value = audio.volume;
  vol.setAttribute("aria-label", "Volume");

  let seeking = false;
  const show = () => {
    const playing = !audio.paused;
    btn.textContent = playing ? "❚❚ Pause" : "▶ Play";
    btn.setAttribute("aria-pressed", playing);
    const t = seeking ? Number(bar.value) : audio.currentTime;
    if (!seeking) bar.value = t;
    time.textContent = `${clock(t)} / ${clock(music.seconds)}`;
  };
  btn.addEventListener("click", () => (audio.paused ? audio.play() : audio.pause()));
  bar.addEventListener("input", () => { seeking = true; show(); });
  bar.addEventListener("change", () => { audio.currentTime = Number(bar.value); seeking = false; show(); });
  vol.addEventListener("input", () => { audio.volume = Number(vol.value); });
  audio.onplay = audio.onpause = audio.ontimeupdate = audio.onended = show;
  show();
  box.append(btn, bar, time, vol);
  if (modeBtns.length < 2) return box;
  const wrap = el("div", "music-wrap");
  wrap.append(mode, box);
  return wrap;
}

// Buttons to the previous and next song in the order of dialogues.js.
function songNav(d) {
  const i = DIALOGUES.indexOf(d);
  const nav = el("nav", "song-nav");
  const link = (song, dir) => {
    const a = el("a", `prompt-btn song-nav-${dir}`);
    a.href = `#${song.id}`;
    a.append(el("span", "song-nav-label", dir === "prev" ? "← Previous" : "Next →"), el("span", null, song.name));
    return a;
  };
  if (i > 0) nav.append(link(DIALOGUES[i - 1], "prev"));
  if (i < DIALOGUES.length - 1) nav.append(link(DIALOGUES[i + 1], "next"));
  return nav;
}

// A box of dialogue lines; an empty box is shown for prompts with no dialogue yet.
// Each line starts with the speaker's pose picture (an empty space when there is none).
function dialogueBox(lines) {
  const box = el("div", "dialogue");
  if (!lines.length) box.classList.add("blank");
  for (const line of lines) {
    const p = el("div", "line");
    const pose = el("span", "pose");
    if (line.pose) {
      const img = el("img");
      img.src = `images/dialogue/${line.pose}.png`;
      img.alt = "";
      img.loading = "lazy";
      // small pixel drawings are enlarged with crisp pixels
      img.addEventListener("load", () => {
        if (Math.max(img.naturalWidth, img.naturalHeight) <= 128) img.classList.add("pixel");
      });
      pose.append(img);
    }
    const words = el("p", "words");
    const text = el("span", null, line.text);
    if (/^\(.*\)$/.test(line.text)) text.className = "action";
    words.append(el("strong", "speaker", line.speaker), text);
    p.append(pose, words);
    box.append(p);
  }
  return box;
}

function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  const d = DIALOGUES.find((d) => d.id === id);
  if (d) renderDialogue(d);
  else { audio.pause(); renderList(); }
  scrollAfterRoute(!d);
}

addEventListener("hashchange", route);
route();
