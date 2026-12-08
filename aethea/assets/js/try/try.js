/* The "Try it free" section: Aethéa's Listen, Create and Learn rooms on the web, with the app's own melodies, sounds,
   visualizer and free tier. Locked items open a "Continue in the app" sheet; a web access code opens everything. */
import { draw as drawVisual } from "./visualizer.js";
import { drawSound } from "./sound-visual.js";
import { GROUPS, TITLE, FREE, tint, usesGrid } from "./kinds.js";
import { Follower } from "./follow.js";
import { DRUMS, KITS, GRID_ORDER } from "./audio/drums.js";
import { player } from "./audio/player.js";
import { Music, SCALES, MOODS as ENGINE_MOODS } from "./audio/dsp.js";
import { baseMIDI } from "./audio/instruments.js";
import { unlocked, redeem } from "../../../../js/unlock.js";

const APP = "aethea", STORE = "https://apps.apple.com/app/id6829156718", APP_ID = "6829156718";
const FREE_LAYERS = 3, WEB_LAYERS = 8, STEPS = 16, ROWS = 8, MOODS = ["bright", "calm", "dreamy", "mellow", "wistful", "dark"];
const MOOD_TITLE = { bright: "Bright", calm: "Calm", dreamy: "Dreamy", mellow: "Mellow", wistful: "Wistful", dark: "Dark" };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.getElementById("try");
const $ = (sel, el = root) => el.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

let data, lists, defaults, lang = "en", access = unlocked(APP);
const state = { pick: null, fresh: true, inst: "piano", tab: "learn", list: 0, source: null, playing: null, mood: "bright", part: "atmosphere", preview: null, layers: [], selected: -1, max: false };

// ---------- Words: the app's own translations for its names, the site's i18n for the section's words ----------
/** The app's three Creator parts (SoundKind.Category tab titles, ComponentGuide tips). */
const PARTS = [
  ["atmosphere", "Atmosphere", "The background, like rain, wind or soft tones.", ["nature", "tones", "notes", "instruments"], "M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"],
  ["pulse", "Pulse", "The beat, like a heartbeat in your music.", ["beats"], "M2 12h4l2-6 4 12 3-9 2 3h5"],
  ["aria", "Aria", "Your tune, the part you could sing.", ["create", "voice"], "M9 18V6l10-2v12M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zm10-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3z"],
];
/** The grid a part shows before anything of it is on the board: the app's Beat Maker and tune grid. */
const PART_GRID = { pulse: "beats", aria: "notes" };
const partOf = kind => PARTS.find(([, , , cats]) => GROUPS.some(([c, , k]) => cats.includes(c) && k.includes(kind)))?.[0] || "atmosphere";
const partTitle = id => ui("try.part." + id, PARTS.find(p => p[0] === id)[1]);
const app = en => (lang !== "en" && data?.i18n[lang]?.[en]) || en;
const ui = (key, en, vars = {}) => {
  const s = (lang !== "en" && window.AETHEA_I18N?.[lang]?.[key]) || en;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
};
const date = iso => new Date(iso + "T12:00:00").toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
const freeCount = n => n > 0 ? Math.max(1, Math.ceil(n * .3)) : 0;
const isFree = kind => !!access || FREE.has(kind);

// ---------- Visual group, as MelodyVisualGroup.detect ----------
function visualGroup(m, listId) {
  if (!m) return "standard";
  const n = m.name.toLowerCase(), kinds = new Set(m.layers.map(l => l.kind));
  if (/yoga|salutation|stretch|savasana|asana/.test(n)) return "yoga";
  if (/garden|bubble|moon boat|kid|lullaby/.test(n)) return "kids";
  if (kinds.has("singingBowl") && m.tempo <= 62) return "yoga";
  if (kinds.has("musicBox")) return "kids";
  if (kinds.has("deepDrone") && m.mood === "calm") return "yoga";
  if (kinds.has("ocean") || kinds.has("stream") || kinds.has("birds")) return "nature";
  if (m.mood === "calm" || m.mood === "dreamy") return "calm";
  return { yoga: "yoga", "little-ones": "kids", "story-tunes": "kids", "nature-walk": "nature", pets: "nature", "presets-focus": "focus",
    focus: "focus", "living-beats": "songs", "presets-relax": "calm", sleep: "calm" }[listId] || "standard";
}

// ---------- Player ----------
const board = () => ({ name: "", mood: state.mood, root: 0, tempo: 72, blocks: 16, masterVolume: .8, layers: state.layers });
function play(melody, source, label) {
  document.dispatchEvent(new CustomEvent("aethea:play-try"));
  state.playing = { melody, label, group: visualGroup(melody, source === "listen" ? lists[state.list].id : null) };
  state.source = source; follow.reset();
  player.play(melody).catch(e => { console.error("try: audio", e); note(ui("try.noAudio", "This browser can't play the sound engine.")); });
  loop();
}
const note = msg => { $(".try-now span").textContent = msg; };
function stop() { player.stop(); state.source = null; render(); }
document.addEventListener("aethea:stop-try", () => { if (state.source) stop(); });

// ---------- Visualizer stage (the app's Listen picture) ----------
const follow = new Follower();
let raf = 0, visible = false;
function frame(now) {
  raf = 0;
  const cv = $(".try-visual canvas"), m = state.playing?.melody;
  if (!cv) return;
  const dpr = Math.min(devicePixelRatio || 1, 1.5), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  const moving = !!state.source && !reduce, t = moving ? now / 1000 : 0;
  drawVisual(ctx, { w, h, ...follow.frame(m, player.frame, t, !!state.source, moving), group: state.playing?.group || "standard", mood: m?.mood || state.mood });
  if (moving && visible && !document.hidden) raf = requestAnimationFrame(frame);
  // Board cards' small pictures follow the music.
  if (state.tab === "create") root.querySelectorAll(".try-layer canvas").forEach(c => paintSound(c, c.dataset.kind, t));
}
const loop = () => { if (!raf) raf = requestAnimationFrame(frame); };
function paintSound(cv, kind, t) {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
  if (cv.width !== w) { cv.width = w; cv.height = h; }
  const ctx = cv.getContext("2d"); ctx.clearRect(0, 0, w, h); drawSound(ctx, kind, t, w, h);
}
document.addEventListener("visibilitychange", loop);

// What Play starts when nothing plays: the picked melody, or the Create board in Create (the app's first preset to begin with).
function staged() {
  if (state.tab === "create" && state.layers.length) return { melody: board(), label: null, group: "standard", source: "create" };
  return state.pick && { melody: state.pick, label: app(state.pick.name), group: visualGroup(state.pick, state.pickList), source: "listen" };
}

// ---------- MP4: a minute of what Play plays, with its picture (export-mp4.js loads on the first tap) ----------
const canVideo = typeof VideoEncoder === "function" && typeof AudioEncoder === "function" && typeof OfflineAudioContext === "function";
let exporting = null;
async function exportVideo() {
  if (exporting) return exporting.abort();
  const st = state.source ? state.playing : staged(); if (!st) return;
  const ctl = exporting = new AbortController(), btn = $(".try-export"), name = st.label || ui("try.mine", "My melody");
  const show = p => { btn.textContent = ui("try.exporting", "Making the video… {p}%", { p: Math.round(p * 100) }); };
  show(0); btn.setAttribute("aria-busy", "true");
  try {
    const { exportMp4 } = await import("./export-mp4.js");
    const { blob } = await exportMp4(structuredClone(st.melody), { seconds: 60, group: st.group, title: name, progress: show, signal: ctl.signal });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name.replace(/[\\/:*?"<>|]/g, "-") + ".mp4" });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  } catch (e) { if (e.name !== "AbortError") { console.error("try: export", e); note(ui("try.exportFailed", "The video couldn't be made in this browser.")); } }
  finally { exporting = null; btn.removeAttribute("aria-busy"); btn.textContent = ui("try.export", "Save as MP4"); }
}

// ---------- Views ----------
function render() {
  root.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === state.tab)));
  if (!state.source) state.playing = staged();
  const m = state.playing;
  $(".try-now b").textContent = m ? (m.label || ui("try.mine", "My melody")) : ui("try.empty", "Tap a melody or add a sound to start.");
  $(".try-now span").textContent = m ? app(MOOD_TITLE[m.melody.mood]) + (state.fresh ? " · " + ui("try.start", "Press Play, then tap anything to change it.") : "") : "";
  const pb = $(".try-play"); pb.hidden = !m; pb.textContent = state.source ? ui("try.stop", "Stop") : ui("try.play", "Play");
  const eb = $(".try-export"); eb.hidden = !m || !canVideo; if (!exporting) eb.textContent = ui("try.export", "Save as MP4");
  pb.setAttribute("aria-pressed", String(!!state.source)); pb.classList.toggle("hint", state.fresh && !reduce);
  $(".try-body").innerHTML = { listen: listenView, create: createView, learn: learnView }[state.tab]();
  if (state.tab === "create") { root.querySelectorAll(".try-shelf canvas, .try-layer canvas").forEach(c => paintSound(c, c.dataset.kind, 0)); }
  if (state.tab === "learn") mountInstrument();
  renderCode(); loop(); headCol = -1; followPlayhead();
}

function listenView() {
  const total = lists.reduce((n, l) => n + l.melodies.length, 0), list = lists[state.list];
  return `<p class="try-note"><b>${esc(ui("try.listenFree", "Every built-in melody is free."))}</b> ${esc(ui("try.listenCount", "{n} melodies in {p} playlists.", { n: total, p: lists.length }))}</p>
  <div class="try-chips" role="group" aria-label="${esc(ui("try.playlists", "Playlists"))}">${lists.map((l, i) =>
    `<button type="button" aria-pressed="${i === state.list}" data-list="${i}">${esc(app(l.name))}</button>`).join("")}</div>
  <div class="try-grid">${list.melodies.map((m, i) => { const on = state.source === "listen" && state.playing?.melody === m, sel = !on && state.pick === m;
    return `<button type="button" class="try-tile${on ? " on" : sel ? " sel" : ""}" data-melody="${i}" aria-pressed="${on}" style="--c:${cssTint(m.layers[0]?.kind)}">
    <b>${esc(app(m.name))}</b><span>${m.layers.map(l => esc(app(TITLE[l.kind]))).join(" · ")}</span></button>`; }).join("")}</div>`;
}

function createView() {
  const limit = access ? WEB_LAYERS : FREE_LAYERS, part = PARTS.find(p => p[0] === state.part);
  const head = access ? ui("try.createOpen", "Every sound is open. Tap a sound to add it.")
    : ui("try.createFree", "{n} sounds are free. Play up to {k} together. Tap a sound to add it.", { n: FREE.size, k: FREE_LAYERS });
  return `<p class="try-note">${esc(head)}${state.max ? ` <b>${esc(ui("try.webMax", "The web plays up to {n} sounds together. The app has no limit.", { n: WEB_LAYERS }))}</b>` : ""}</p>
  <div class="try-chips" role="group" aria-label="${esc(ui("try.mood", "Mood"))}">${MOODS.map(m =>
    `<button type="button" aria-pressed="${m === state.mood}" data-mood="${m}">${esc(app(MOOD_TITLE[m]))}</button>`).join("")}</div>
  <div class="try-board" aria-label="${esc(ui("try.board", "Your melody"))}">
    ${state.layers.map((l, i) => `<div class="try-layer${i === state.selected ? " sel" : ""}" style="--c:${cssTint(l.kind)}">
      <button type="button" class="try-layer-name" data-select="${i}" aria-pressed="${i === state.selected}"><canvas data-kind="${l.kind}" aria-hidden="true"></canvas><small class="try-tag try-tag-${partOf(l.kind)}">${esc(partTitle(partOf(l.kind)))}</small><b>${esc(app(TITLE[l.kind]))}</b></button>
      <input type="range" min="0" max="1" step="0.01" value="${l.volume}" data-volume="${i}" aria-label="${esc(ui("try.volume", "Volume") + " · " + app(TITLE[l.kind]))}">
      <button type="button" class="try-x" data-remove="${i}" aria-label="${esc(ui("try.remove", "Remove") + " " + app(TITLE[l.kind]))}">×</button></div>`).join("")}
    <p class="try-count">${state.layers.length} / ${limit}</p>
  </div>
  <p class="try-parts-lead">${esc(ui("try.parts", "Every melody is made of three parts. Collect sounds from each."))}</p>
  <div class="try-parts" role="tablist" aria-label="${esc(ui("try.partsLabel", "Parts"))}">${PARTS.map(([id, , line, , icon]) => { const n = state.layers.filter(l => partOf(l.kind) === id).length;
    return `<button type="button" role="tab" class="try-part try-part-${id}" data-part="${id}" aria-selected="${id === state.part}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg>
      <b>${esc(partTitle(id))}</b><span>${esc(ui("try.part." + id + ".line", line))}</span><i>${n ? esc(ui("try.onBoard", "{n} on the board", { n })) : esc(ui("try.collect", "Tap to collect"))}</i></button>`; }).join("")}</div>
  <div class="try-shelf" role="tabpanel">${GROUPS.filter(([id]) => part[3].includes(id)).map(([id, title, kinds]) => `<div class="try-group">${part[0] === "atmosphere" ? `<h3>${esc(app(title))}</h3>` : ""}<div class="try-grid">${kinds.map(k => {
    const free = k !== "voice" && isFree(k), inBoard = state.layers.some(l => l.kind === k);
    return `<button type="button" class="try-tile ${free ? "free" : "lock"}${inBoard ? " sel" : ""}" data-${free ? "add" : "locked"}="${k}" style="--c:${cssTint(k)}"><canvas data-kind="${k}" aria-hidden="true"></canvas>
      <b>${esc(app(TITLE[k]))}</b>${free ? "" : `<span>${esc(k === "voice" ? ui("try.inApp", "In the app") : "Aethéa Pearl")}</span>`}</button>`; }).join("")}</div></div>`).join("")}</div>
  ${gridLayer() ? gridView(gridLayer()) : ""}`;
}

function gridView(l) {
  const beats = l.kind === "beats", rows = beats ? GRID_ORDER : [...Array(ROWS).keys()].reverse();
  const label = r => beats ? app(data.drums[DRUMS[r]]) : String(r + 1);
  const preview = l === state.preview, name = partTitle(partOf(l.kind));
  return `<div class="try-pattern${preview ? " preview" : ""}">
    ${preview ? `<div class="try-preview-bar"><span>${esc(ui("try.previewNote", "A {part} to start from. Change the squares, then add it to your melody.", { part: name }))}</span>
      <button type="button" class="btn-ghost" data-addpreview>${esc(ui("try.addPreview", "Add {part} to the board", { part: name }))}</button></div>` : ""}
    ${beats ? `<label class="try-kit">${esc(ui("try.kit", "Drum kit"))} <select data-kit>${KITS.map(k => `<option value="${k}"${k === (l.kit || "classic") ? " selected" : ""}>${esc(app(data.kits[k]))}</option>`).join("")}</select></label>` : ""}
    <p class="try-hint">${esc(beats ? ui("try.drumHint", "Each row is one drum, and time goes from left to right. Tap a box to play that drum there. Four boxes make one beat.") : ui("try.gridHint", "Tap squares to change the tune. Higher squares sound higher."))}</p>
    <div class="try-cells" style="--rows:${rows.length}" role="grid">${rows.map(r => `<span class="try-row-label">${esc(label(r))}</span>` +
      Array.from({ length: STEPS }, (_, s) => { const on = l.cells.includes(r * STEPS + s);
        return `<button type="button" class="${on ? "on" : ""}${s % 4 === 0 ? " beat" : ""}" data-cell="${r * STEPS + s}" data-col="${s}" aria-pressed="${on}" aria-label="${esc(label(r))} · ${s + 1}" style="--n:${beats ? "var(--icy)" : rowTint(r)}"></button>`; }).join("")).join("")}</div></div>`;
}

function learnView() {
  const insts = [["piano", "Piano"], ["guitar", "Guitar"], ["dhol", "Dhol"], ["tongue", "Tongue Drum"]];
  const hint = { piano: ui("try.pianoHint", "Tap the keys, or press A to K on your keyboard."), guitar: ui("try.guitarHint", "Tap a string, or drag across them to strum. Higher up the neck sounds higher. Drag the wood to turn it."),
    dhol: ui("try.dholHint", "The middle plays Dum, the skin Slap and Tak, the hoop Tik. Drag around it to turn it."), tongue: ui("try.tongueHint", "Tap a petal. The big ones are low, the small ones are high.") }[state.inst];
  return `<p class="try-note"><b>${esc(ui("try.learnFree", "The first pages of every course are free in the app."))}</b> ${esc(ui("try.learnPlay", "Play the instruments right here."))}</p>
  <div class="try-chips" role="group" aria-label="${esc(ui("try.instruments", "Instruments"))}">${insts.map(([k, en]) => `<button type="button" aria-pressed="${k === state.inst}" data-inst="${k}">${esc(app(en))}</button>`).join("")}</div>
  <div class="try-inst try-inst-${state.inst}">${state.inst === "piano" ? pianoView() : state.inst === "tongue" ? `<canvas aria-label="${esc(app("Tongue Drum"))}"></canvas>` : `<div class="try-3d" aria-label="${esc(app(state.inst === "guitar" ? "Guitar" : "Dhol"))}"></div>`}</div>
  <p class="try-hint">${esc(hint)}</p>
  ${data.families.map(f => `<div class="try-family"><h3>${esc(app(f.title))}</h3><p>${esc(app(f.tagline))}</p>${f.courses.map(id => { const c = data.courses[id], k = freeCount(c.pages);
    return `<button type="button" class="try-course" data-course="${id}"><b>${esc(app(c.title))}</b><small>${esc(app(c.subtitle))}</small>
      <span class="try-meter">${esc(access ? ui("try.allPages", "{n} pages", { n: c.pages }) : ui("try.freePages", "{k} of {n} pages free", { k, n: c.pages }))}<i style="--p:${access ? 1 : k / c.pages}"></i></span></button>`; }).join("")}</div>`).join("")}`;
}

// The piano: two octaves from Do (C4), as the app's keyboards; keys A W S E D F T G Y H U J K play the first octave.
const KEYS = "awsedftgyhujk";
function pianoView() {
  const keys = []; for (let n = 60; n < 84; n++) keys.push(n);
  const black = n => [1, 3, 6, 8, 10].includes(n % 12);
  return `<div class="try-piano" role="group" aria-label="${esc(app("Piano"))}">${keys.map(n => `<button type="button" class="${black(n) ? "k-b" : "k-w"}" data-midi="${n}"
    aria-label="${["Do", "Do♯", "Re", "Re♯", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "La♯", "Si"][n % 12]} ${Math.floor(n / 12) - 1}"></button>`).join("")}</div>`;
}
function strike(midi, el) {
  document.dispatchEvent(new CustomEvent("aethea:play-try"));
  player.send({ type: "strike", midi, instrument: "piano", velocity: .8, tone: .5, sustain: 1.2 }).catch(e => console.error("try: piano", e));
  if (el) { el.classList.add("down"); setTimeout(() => el.classList.remove("down"), 180); }
}

// The guitar, dhol and tongue drum load only when picked (the 3D ones bring three.js).
let mounted = null;
const live = msg => { document.dispatchEvent(new CustomEvent("aethea:play-try")); player.send(msg).catch(e => console.error("try: instrument", e)); };
async function mountInstrument() {
  mounted?.stage?.dispose(); mounted = null;
  const k = state.inst, host = $(".try-inst"); if (!host || k === "piano") return;
  try {
    if (k === "tongue") mounted = (await import("./tongue.js")).mountTongue($("canvas", host), row => live({ type: "drum", row, kit: "tongueDrum", mood: "calm", root: 0 }));
    else if (k === "guitar") mounted = (await import("./guitar3d.js")).mountGuitar($(".try-3d", host), midi => live({ type: "pluck", midi, velocity: .8 }));
    else mounted = (await import("./dhol3d.js")).mountDhol($(".try-3d", host), row => live({ type: "drum", row, kit: "dhol", mood: "calm", root: 0 }));
  } catch (e) { console.error("try: instrument", e); host.textContent = ui("try.no3d", "This browser can't show the 3D instrument."); }
}

const cssTint = k => { const c = tint(k); return `rgb(${c.map(v => Math.round(v * 255)).join(",")})`; };
const rowTint = r => { const t = r / (ROWS - 1), mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const P = { pearl: [.86, .89, .93], icy: [.61, .8, 1], violet: [.72, .65, .97] };
  const c = t < .5 ? mix(P.pearl, P.icy, t * 2) : mix(P.icy, P.violet, (t - .5) * 2); return `rgb(${c.map(v => Math.round(v * 255)).join(",")})`; };

// ---------- Locked sheet and code ----------
const sheet = () => $(".try-sheet");
function locked(title, message) {
  const d = sheet();
  d.querySelector("h3").textContent = title; d.querySelector(".try-sheet-msg").textContent = message;
  d.showModal ? d.showModal() : d.setAttribute("open", "");
}
function renderCode() {
  root.querySelectorAll("[data-code-box]").forEach(box => {
    const done = $("[data-code-done]", box), form = $("form", box);
    form.hidden = !!access; done.hidden = !access;
    if (!access) return;
    $("[data-code-until]", box).textContent = ui("try.codeOk", "Full preview open until {d}.", { d: date(access.expiresOn) });
    // Only real App Store offer codes can be redeemed in the app; web codes are site-only.
    const store = access.source === "appstore" && access.code, link = $("[data-redeem-app]", box);
    link.hidden = !store; $("[data-web-only]", box).hidden = !!store;
    if (store) link.href = `https://apps.apple.com/redeem?ctx=offercodes&id=${APP_ID}&code=${encodeURIComponent(access.code)}`;
  });
}
async function submitCode(form) {
  const input = $("input", form), msg = $("[data-code-msg]", form.closest("[data-code-box]")), btn = $("button", form), code = input.value;
  if (!code.trim()) { input.focus(); return; }
  btn.disabled = true; msg.textContent = ui("try.codeChecking", "Checking…");
  const out = await redeem(APP, code);
  btn.disabled = false;
  if (out.ok) {
    access = out; msg.textContent = ""; input.value = "";
    render();
  } else msg.textContent = out.status === "network" ? ui("try.codeNet", "We couldn't check the code. Please try again in a moment.")
    : out.status === "rate" ? ui("try.codeRate", "Too many tries for today. Please try again tomorrow.")
    : ui("try.codeBad", "That code didn't work. Check it and try again.");
}

// ---------- Grid: the open part's pattern, a tapped square's sound, and the playhead ----------
/** The grid on show: the selected board layer of the open part, else a preview of the part's first pattern. */
function gridLayer() {
  const sel = state.layers[state.selected];
  if (sel && usesGrid(sel.kind) && partOf(sel.kind) === state.part) return sel;
  return state.preview && partOf(state.preview.kind) === state.part ? state.preview : null;
}
/** One square, played at once the way the loop plays it (InstrumentGenerator, DrumGenerator). */
function hearCell(l, cell) {
  const row = Math.trunc(cell / STEPS);
  if (l.kind === "beats") return live({ type: "drum", row, kit: l.kit || "classic", mood: state.mood, root: 0, tone: l.tone });
  const instr = l.kind === "notes" ? l.instrument || "bell" : l.kind, family = instr === "guitar" ? "pluck" : ["violin", "cello", "saxophone"].includes(instr) ? "hold" : "strike";
  const midi = Music.midi(baseMIDI(instr), row, SCALES[Math.max(0, ENGINE_MOODS.indexOf(state.mood))]) + (l.pitch || 0);
  live({ type: family, midi, instrument: instr, velocity: .75, tone: l.tone, ring: l.character, sustain: .4 + 1.6 * l.character, seconds: (1 + Math.trunc(l.character * 7)) * 30 / 72 });
}
// The column that sounds now lights up, so it is always clear what plays (the app's grid playhead).
let headCol = -1, headTimer = 0;
function playhead() {
  const cells = $(".try-pattern:not(.preview) .try-cells"), on = cells && state.source === "create" && state.selected >= 0;
  const s = on ? player.frame.steps[state.selected] ?? -1 : -1;
  if (s === headCol) return;
  headCol = s; root.querySelectorAll(".try-cells .now").forEach(b => b.classList.remove("now"));
  if (s >= 0) cells.querySelectorAll(`[data-col="${s}"]`).forEach(b => b.classList.add("now"));
}
const followPlayhead = () => { if (state.source === "create") { if (!headTimer) headTimer = setInterval(playhead, 40); } else { clearInterval(headTimer); headTimer = 0; } playhead(); };

// ---------- Events ----------
function addLayer(kind, layer = structuredClone(defaults[kind])) {
  const limit = access ? WEB_LAYERS : FREE_LAYERS;
  if (state.layers.length >= limit) {
    if (access) { state.max = true; render(); return; }
    return locked(app("Stack More Sounds"), app(`In the free app, a melody can play ${FREE_LAYERS} sounds at the same time. With Aethéa Pearl you can stack as many as you like.`));
  }
  state.max = false;
  state.layers.push(layer); state.selected = usesGrid(kind) ? state.layers.length - 1 : state.selected; state.preview = null;
  play(board(), "create", null); render();
}
function onClick(e) {
  const t = e.target.closest("button, a"); if (!t || !root.contains(t)) return;
  const d = t.dataset;
  if (d.tab) { state.tab = d.tab; render(); }
  else if (d.inst) { state.inst = d.inst; render(); }
  else if (d.list) { state.list = +d.list; render(); }
  else if (d.melody) { const m = lists[state.list].melodies[+d.melody]; state.fresh = false;
    if (state.source === "listen" && state.playing?.melody === m) stop(); else { state.pick = m; state.pickList = lists[state.list].id; play(m, "listen", app(m.name)); render(); } }
  else if (t.classList.contains("try-export")) exportVideo();
  else if (t.classList.contains("try-play")) { state.fresh = false; if (state.source) stop(); else { const st = staged(); if (st) { play(st.melody, st.source, st.label); render(); } } }
  else if (d.part) { state.part = d.part; state.fresh = false;
    if (!state.layers[state.selected] || partOf(state.layers[state.selected].kind) !== d.part) state.selected = PART_GRID[d.part] ? state.layers.findIndex(l => partOf(l.kind) === d.part) : -1;
    state.preview = state.selected < 0 && PART_GRID[d.part] ? structuredClone(defaults[PART_GRID[d.part]]) : null; render(); }
  else if ("addpreview" in d) { state.fresh = false; addLayer(state.preview.kind, state.preview); }
  else if (d.mood) { state.mood = d.mood; if (state.source === "create") player.send({ type: "update", composition: board() }); if (state.playing && !state.playing.label) state.playing.melody = board(); render(); }
  else if (d.add) { state.fresh = false; addLayer(d.add); }
  else if (d.locked) { const k = d.locked;
    if (k === "voice") locked(app(TITLE.voice), ui("try.voice", "My Voice records your singing, so it lives in the app."));
    else locked(app("%@ Is in Aethéa Pearl").replace("%@", app(TITLE[k])), app(`The free app has ${FREE.size} sounds to play with. Aethéa Pearl opens every sound and instrument.`)); }
  else if (d.select) { state.selected = +d.select === state.selected ? -1 : +d.select; if (state.selected >= 0) state.part = partOf(state.layers[state.selected].kind); render();
    $(".try-pattern")?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }); }
  else if (d.remove) { state.layers.splice(+d.remove, 1); state.selected = -1; state.max = false;
    if (state.layers.length) { if (state.source === "create") play(board(), "create", null); else state.playing = { melody: board(), label: null, group: "standard" }; }
    else { if (state.source === "create") player.stop(); state.source = null; state.playing = null; }
    render(); }
  else if (d.cell) { const l = gridLayer(), c = +d.cell, i = l.cells.indexOf(c);
    i < 0 ? l.cells.push(c) : l.cells.splice(i, 1); t.classList.toggle("on", i < 0); t.setAttribute("aria-pressed", String(i < 0));
    if (i < 0) hearCell(l, c);
    if (l === state.preview) return;
    if (state.source === "create") player.send({ type: "update", composition: board() }); else { play(board(), "create", null); render(); } }
  else if (d.course) { const c = data.courses[d.course];
    locked(access ? app(c.title) : app("The Rest of %@ Is in Aethéa Pearl").replace("%@", app(c.title)),
      access ? ui("try.lessonApp", "Lessons play in the app, with Read Aloud and a little game on every page.")
        : app("The first pages of every course are free. Aethéa Pearl opens the rest, so you can keep learning.")); }
  else if ("close" in d) sheet().close();
}

async function init() {
  const base = new URL(".", import.meta.url);
  [lists, defaults, data] = await Promise.all(["melodies.json", "layers.json", "app-data.json"].map(f => fetch(new URL(f, base)).then(r => {
    if (!r.ok) throw new Error(f + " " + r.status); return r.json(); })));
  lang = document.documentElement.lang || "en";
  new MutationObserver(() => { lang = document.documentElement.lang || "en"; render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  // Something is picked from the start, so Play always plays: the first melody, and the first two sounds of the app's first preset on the board (room left to add one).
  state.pick = lists[0].melodies[0]; state.pickList = lists[0].id;
  state.layers = ["ocean", "notes"].map(k => structuredClone(defaults[k])); state.mood = lists[0].melodies[0].mood;
  root.classList.add("ready");
  root.addEventListener("click", onClick);
  root.addEventListener("input", e => { const v = e.target.dataset.volume; if (v == null) return; state.layers[+v].volume = +e.target.value;
    if (state.source === "create") player.send({ type: "update", composition: board() }); });
  root.addEventListener("change", e => { if (!("kit" in e.target.dataset)) return; const l = gridLayer(); l.kit = e.target.value;
    if (l === state.preview) hearCell(l, 0); else if (state.source === "create") play(board(), "create", null); });
  root.addEventListener("pointerdown", e => { const k = e.target.closest("[data-midi]"); if (k) { e.preventDefault(); strike(+k.dataset.midi, k); } });
  root.addEventListener("submit", e => { e.preventDefault(); submitCode(e.target); });
  sheet().addEventListener("click", e => { if (e.target === sheet()) sheet().close(); });
  addEventListener("keydown", e => { if (state.tab !== "learn" || e.repeat || e.metaKey || e.ctrlKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    const i = KEYS.indexOf(e.key.toLowerCase()); if (i < 0 || !visible) return; strike(60 + i, $(`[data-midi="${60 + i}"]`)); });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; loop(); }).observe($(".try-visual"));
  render();
}

// Load the data only when the section comes near, so the page opens as fast as before.
new IntersectionObserver((es, io) => { if (!es[0].isIntersecting) return; io.disconnect();
  init().catch(e => { console.error("try: init", e); $(".try-body").textContent = ui("try.failed", "This part couldn't load. Please reload the page."); });
}, { rootMargin: "800px" }).observe(root);
