/* Aethéa's Listen picture, ported line for line from the app's VisualizerPainter (Swift Canvas → Canvas 2D).
   Pure drawing: draw(ctx, frame) paints one frame; the player supplies levels, steps and notes. */
export const P = {
  obsidian: [.055, .059, .075], graphite: [.165, .176, .204], pearl: [.788, .808, .839], slate: [.557, .592, .659],
  icy: [.498, .702, .902], deepIce: [.369, .498, .722], violet: [.541, .435, .820], deepViolet: [.294, .247, .478],
};
export const mix = (a, b, t) => { t = Math.min(Math.max(t, 0), 1); return a.map((v, i) => v + (b[i] - v) * t); };
export const rgba = (c, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
export const spectrum = f => { const t = Math.min(Math.max(f, 0), 1); return t < .5 ? mix(P.pearl, P.icy, t * 2) : mix(P.icy, P.violet, (t - .5) * 2); };
const ROWS = 8, STEPS = 16, TAU = Math.PI * 2;
export const noteColor = row => spectrum(row / (ROWS - 1));
const softWhite = [.965, .969, .984], nacre = [.910, .835, .890];
const warmViolet = mix(P.violet, P.pearl, .55), slateViolet = mix(P.slate, P.violet, .3);
const icyPearl = mix(P.pearl, P.icy, .3), dusk = mix(P.deepViolet, P.graphite, .3);
export const MOOD = { bright: P.slate, calm: P.icy, dreamy: P.violet, mellow: P.graphite, wistful: P.deepIce, dark: P.deepViolet };
const seed = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const fmod = (a, b) => a - b * Math.trunc(a / b);

export function draw(ctx, f) {
  // f: {w, h, layers:[{id, kind, tint, grid?:bool[][] rows×steps, drum?:bool}], levels, steps, notes:[{layer,row,time,drum}], group, mood, time, moving}
  const { w, h, layers, levels, steps, notes, time, moving } = f, mood = MOOD[f.mood] || P.icy;
  const isWide = w > h * 1.15;
  const c = isWide ? { x: w * .36, y: h * .5 } : { x: w / 2, y: h * .56 };
  const R = Math.min(w, h) * .11;
  const energy = !levels.length ? .12 : Math.min(1, Math.max(.12, levels.reduce((a, b) => a + b, 0) / levels.length * 1.6));
  const level = i => i < levels.length ? Math.max(levels[i], .12) : .12;
  const tint = i => i < layers.length ? layers[i].tint : mood;
  const planetCount = Math.min(layers.length, 8);
  const ell = (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(rx, 0), Math.max(ry, 0), 0, 0, TAU); };
  const radial = (x, y, r0, r1, stops) => { const g = ctx.createRadialGradient(x, y, Math.max(r0, 0), x, y, Math.max(r1, .01)); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
  const stroke = (style, lw, dash) => { ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); };
  const fill = style => { ctx.fillStyle = style; ctx.fill(); };
  function orb(p, r, color, glow, op = 1) {
    const halo = r * 3; ell(p.x, p.y, halo, halo); fill(radial(p.x, p.y, 0, halo, [rgba(color, .35 * glow * op), rgba(color, 0)]));
    ell(p.x, p.y, r, r); fill(radial(p.x - r * .3, p.y - r * .3, 0, r * 1.3, [rgba(softWhite, op), rgba(color, op)]));
  }
  const pt = (a, d) => ({ x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d });
  const tilt = -.2;
  const orbitR = i => { const n = Math.max(Math.min(layers.length, 8), 1), inner = R * 1.9, room = w * (isWide ? .33 : .46); const outer = Math.max(inner + 20, Math.min(room, h * 1.05)); return inner + (outer - inner) * (i + 1) / n; };
  const planetPos = i => { const rx = orbitR(i), ry = rx * .36, sp = .16 / (1 + i * .55); const a = (moving ? time * sp : 0) + seed(i, 41) * TAU; const x = rx * Math.cos(a), y = ry * Math.sin(a); return { x: c.x + x * Math.cos(tilt) - y * Math.sin(tilt), y: c.y + x * Math.sin(tilt) + y * Math.cos(tilt) }; };
  const strengthOf = kinds => { let best = null; layers.forEach((l, i) => { if (kinds.includes(l.kind)) best = Math.max(best ?? 0, level(i)); }); return best; };
  const tintOf = k => (layers.find(l => l.kind === k) || {}).tint || mood;
  const rotEll = (cx, cy, rx, ry, rot) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot, 0, TAU); };

  // glow
  ctx.fillStyle = radial(c.x, c.y, 0, Math.max(w, h) * (.5 + .12 * energy), [rgba(mood, .16 + .18 * energy), rgba(P.deepViolet, .14), rgba(P.deepViolet, 0)]);
  ctx.fillRect(0, 0, w, h);
  // stars
  for (let i = 0; i < 90; i++) {
    const tw = moving ? .5 + .5 * Math.sin(time * (.2 + .3 * seed(i, 23)) + seed(i, 24) * 6) : .6, r = .5 + seed(i, 25);
    const b = Math.min(Math.max(tw * seed(i, 26), 0), 1), step = Math.min(Math.floor(b * 6), 5);
    ell(seed(i, 21) * w, seed(i, 22) * h, r, r); fill(rgba(P.pearl, .08 + .3 * ((step + .5) / 6)));
  }
  // scenes
  let a;
  if ((a = strengthOf(["wind"])) != null) { const col = tintOf("wind"); for (let i = 0, n = 8 + Math.floor(16 * a); i < n; i++) {
    const sp = .08 + .25 * a + .1 * seed(i, 1), x = (fmod(seed(i, 2) + time * sp, 1.3) - .15) * w, y = h * (.1 + .75 * seed(i, 3)) + Math.sin(time * .7 + i) * 6, len = w * (.05 + .1 * seed(i, 4)) * (.6 + a);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len / 2, y + 6 * Math.sin(time + i), x + len, y - 4);
    const g = ctx.createLinearGradient(x, y, x + len, y); g.addColorStop(0, rgba(col, 0)); g.addColorStop(.5, rgba(col, .55)); g.addColorStop(1, rgba(col, 0)); ctx.lineCap = "round"; stroke(g, 1.5); } }
  if ((a = strengthOf(["rain", "thunder"])) != null) { const col = mix(tintOf("rain"), P.pearl, .4); for (let i = 0, n = 30 + Math.floor(70 * a); i < n; i++) {
    const fall = fmod(seed(i, 5) + time * (.5 + .4 * seed(i, 6)), 1), x = seed(i, 7) * (w + 40) - 20 - fall * 20, y = fall * (h + 30) - 15, len = 8 + 10 * a;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * .25, y + len); stroke(rgba(col, .25 + .4 * seed(i, 8)), 1.2); } }
  if ((a = strengthOf(["thunder"])) != null && moving) { const fl = Math.max(0, Math.sin(time * .9) * Math.sin(time * 2.3) - .85) * 6 * a; if (fl > 0) { ctx.fillStyle = rgba(P.pearl, Math.min(fl, .35)); ctx.fillRect(0, 0, w, h); } }
  if ((a = strengthOf(["birds", "crickets"])) != null) { const col = mix(tintOf("birds"), P.pearl, .5); for (let i = 0, n = 10 + Math.floor(20 * a); i < n; i++) {
    const x = (seed(i, 9) + (moving ? Math.sin(time * .2 + i) * .02 : 0)) * w, y = (.2 + .6 * seed(i, 10)) * h + (moving ? Math.cos(time * .3 + i) * 8 : 0);
    const bl = moving ? Math.max(0, Math.sin(time * (1 + 2 * seed(i, 11)) + seed(i, 12) * 6)) : .5, r = 1.5 + 2.5 * bl * (.5 + a);
    ell(x, y, r * 2, r * 2); fill(rgba(col, .12 * bl)); ell(x, y, r, r); fill(rgba(col, .3 + .7 * bl)); } }
  if ((a = strengthOf(["fireplace"])) != null) for (let i = 0, n = 12 + Math.floor(24 * a); i < n; i++) {
    const rise = fmod(seed(i, 13) + time * (.06 + .1 * seed(i, 14)), 1), x = w * (.3 + .4 * seed(i, 15)) + Math.sin(time * 1.3 + i) * 12 * rise, y = h * (1 - rise * (.45 + .3 * a)), r = 1 + 2 * (1 - rise);
    ell(x, y, r, r); fill(rgba(warmViolet, (1 - rise) * (.4 + .5 * a))); }
  { const idx = steps.findIndex(s => s >= 0); if (idx >= 0) { const col = mix(tint(idx), P.pearl, .3); for (let b = 0; b < 8; b++) {
    const s = (steps[idx] - b + STEPS) % STEPS, fr = (s + .5) / STEPS, x = w * (.06 + .88 * fr), y = h * .93 + Math.sin(fr * TAU * 1.5) * h * .025 + (s % 2 ? 5 : -5);
    ell(x, y, 3, 5); fill(rgba(col, (1 - b / 8) * .8)); } } }
  groupAnimation(ctx, f.group, w, h, c, time, energy, notes, moving, ell, fill, stroke, rgba);
  // note strings
  const slot = p => { const l = isWide ? .56 : .08, r = isWide ? .95 : .92; return l + (r - l) * p / (ROWS - 1); };
  const order = cy => { const pl = [...Array(ROWS).keys()]; let st = BigInt.asUintN(64, BigInt(cy) * 2654435761n + 1n); for (let i = ROWS - 1; i > 0; i--) { st = BigInt.asUintN(64, st * 6364136223846793005n + 1442695040888963407n); const j = Number((st >> 33n) % BigInt(i + 1)); [pl[i], pl[j]] = [pl[j], pl[i]]; } return pl; };
  let slots; if (!moving || time <= 0) slots = [...Array(ROWS).keys()].map(slot); else { const per = 20, cy = Math.floor(time / per), pr = fmod(time / per, 1), t = Math.min(pr / .45, 1), e = t * t * (3 - 2 * t), fr = order(cy), to = order(cy + 1); slots = [...Array(ROWS).keys()].map(r => slot(fr[r]) + (slot(to[r]) - slot(fr[r])) * e); }
  for (let row = 0; row < ROWS; row++) {
    const x = w * slots[row], rest = h * (.34 - .022 * row); let flare = 0, tr = 0;
    for (const n of notes) if (n.row === row && !n.drum) { const age = Math.max(time - n.time, 0); flare += Math.exp(-age * 2.2); tr += Math.sin(age * 38) * Math.exp(-age * 5); }
    flare = Math.min(flare, 1.4);
    const sway = moving ? Math.sin(time * (.3 + .04 * row) + row) * (2 + 4 * energy) : 0, end = { x: x + tr * 5, y: rest + sway + flare * 6 };
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + tr * 9, end.y * .5, end.x, end.y); stroke(rgba(P.pearl, .18 + .35 * Math.min(flare, 1)), .7);
    orb(end, 3 + 2.5 * flare, flare > .05 ? noteColor(row) : P.pearl, .25 + .75 * Math.min(flare, 1));
  }
  // hanging note
  { const head = isWide ? { x: w * .72, y: h * .6 } : { x: w * .7, y: h * .26 }, r = R * (isWide ? .3 : .24) * (1 + .05 * energy), bob = moving ? Math.sin(time * .15) * r * .08 : 0, hc = { x: head.x, y: head.y + bob };
    [3.2, 5, 7.2].forEach((sc, i) => { rotEll(hc.x, hc.y, r * sc, r * sc * .36, -.1); stroke(rgba(P.pearl, .12 + .12 * energy), i == 1 ? .8 : .6, i == 1 ? [1.5, 5] : null); });
    const sx = hc.x + r * .82, sb = hc.y - r * .25; ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, sb); stroke(rgba(P.pearl, .5), 1.2);
    const low = h * .74; [softWhite, P.icy, P.violet].forEach((col, i) => { const sw = moving ? Math.sin(time * (.12 + .02 * i) + i) * r * (.25 + .5 * energy) : 0;
      const st = { x: sx, y: sb - r * (5.6 - .9 * i) }, en = { x: c.x + R * .92, y: c.y + R * (.05 + .18 * i) }, lo = Math.min(hc.y + r * (3 + i), low);
      ctx.beginPath(); ctx.moveTo(st.x, st.y); ctx.bezierCurveTo(sx + r * (4.5 + 1.2 * i) + sw, Math.min(st.y + r * 3, low), (sx + en.x) / 2 + sw * .5, lo, en.x, en.y);
      stroke(rgba(col, .05 + .04 * energy), 4); stroke(rgba(col, .42), .9); });
    const halo = r * 2.6; ell(hc.x, hc.y, halo, halo); fill(radial(hc.x, hc.y, r * .6, halo, [rgba(P.pearl, .28 + .25 * energy), rgba(P.pearl, 0)]));
    ell(hc.x, hc.y, r, r * .85); fill(radial(hc.x - r * .35, hc.y - r * .35, 0, r * 1.5, [rgba(softWhite), rgba(P.pearl), rgba(slateViolet)]));
    rotEll(hc.x, hc.y + r * .1, r * 2.05, r * .42, -.16); stroke(rgba(P.pearl, .6), 1); }
  // strands
  [softWhite, P.icy, P.violet].forEach((col, i) => { const amp = h * (.025 + .05 * energy), base = c.y + (i - 1) * R * .16; ctx.beginPath();
    for (let x = 0; x <= w; x += 5) { const p = x / Math.max(w, 1), y = base + (Math.sin(p * TAU * 1.1 + time * (.18 + .04 * i) + i * .8) + Math.sin(p * TAU * 2.7 - time * .11 + i) * .3) * amp; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    stroke(rgba(col, .05), 4); stroke(rgba(col, .38), .8); });
  // orbits and threads
  for (let i = 0; i < planetCount; i++) { const rx = orbitR(i); rotEll(c.x, c.y, rx, rx * .36, tilt); stroke(rgba(P.pearl, .1 + .2 * level(i)), .7, [2, 6]); }
  for (let i = 0; i < planetCount; i++) { const p = planetPos(i); ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(p.x, p.y);
    const g = ctx.createLinearGradient(c.x, c.y, p.x, p.y); g.addColorStop(0, rgba(softWhite, .05)); g.addColorStop(1, rgba(tint(i), .15 + .5 * level(i))); stroke(g, .8);
    if (i + 1 < planetCount) { const q = planetPos(i + 1); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); stroke(rgba(P.pearl, .05 + .25 * Math.min(level(i), level(i + 1))), .6); } }
  // sound waves
  const ripples = (p, from, reach, str, col, count, speed, salt) => { for (let k = 0; k < count; k++) { const off = k / count + salt * .37, pr = moving ? fmod(time * speed + off, 1) : fmod(off, 1), r = from + (reach - from) * pr; ell(p.x, p.y, r, r * .85); stroke(rgba(col, (1 - pr) * (.08 + .4 * str)), 1); } };
  ripples(c, R * 1.1, R * 2.6, energy, P.icy, 3, .12, 0);
  for (let i = 0; i < planetCount; i++) { const r = R * (.12 + .1 * seed(i, 42)); ripples(planetPos(i), r * 1.2, r * (3 + 5 * level(i)), level(i), mix(tint(i), P.pearl, .4), 2, .2 + .04 * i, i); }
  // planets and moons
  for (let i = 0; i < planetCount; i++) { const p = planetPos(i), r = R * (.12 + .1 * seed(i, 42)) * (1 + .4 * level(i));
    orb(p, r, mix(tint(i), P.pearl, .35), .25 + .6 * level(i));
    if (i % 3 === 1) { rotEll(p.x, p.y, r * 1.9, r * .42, .3); stroke(rgba(P.pearl, .55), .8); }
    const L = layers[i]; if (L.grid && steps[i] >= 0) for (const [back, fade] of [[2, .2], [1, .5], [0, 1]]) { const s = (steps[i] - back + STEPS) % STEPS;
      for (let row = 0; row < L.grid.length; row++) if (L.grid[row][s]) { const ang = row / ROWS * TAU + time * .4, d = r * (2 + .25 * row); orb({ x: p.x + Math.cos(ang) * d, y: p.y + Math.sin(ang) * d * .6 }, Math.max(1.5, r * .28), noteColor(row), .6 * fade, fade); } } }
  // note pulses
  for (const n of notes) { const i = layers.findIndex(l => l.id === n.layer); if (i < 0 || i >= planetCount) continue; const pr = Math.min(Math.max(time - n.time, 0) / (n.drum ? .7 : 1.6), 1); if (pr >= 1) continue;
    const e = pr * pr * (3 - 2 * pr), fr = planetPos(i); orb({ x: fr.x + (c.x - fr.x) * e, y: fr.y + (c.y - fr.y) * e }, n.drum ? 2 : 2.2 + .35 * n.row, n.drum ? P.pearl : noteColor(n.row), .8 * (1 - pr), 1 - pr * .8); }
  // aura
  { const n = Math.max(layers.length, 1), inner = R * (1.14 + .08 * energy); ctx.lineCap = "round"; for (let t = 0; t < 96; t++) { const i = t % n, sw = moving ? .75 + .25 * Math.sin(time * (.6 + i * .1) + t * .3) : .85, len = R * (.05 + .45 * level(i) * sw), ang = t / 96 * TAU - Math.PI / 2, s = pt(ang, inner), e = pt(ang, inner + len);
    ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(e.x, e.y); const g = ctx.createLinearGradient(s.x, s.y, e.x, e.y), col = mix(tint(i), P.pearl, .4); g.addColorStop(0, rgba(col, .75)); g.addColorStop(1, rgba(col, 0)); stroke(g, 1.1); } }
  // pearl
  { const br = moving ? 1 + .025 * Math.sin(time * .5) : 1, r = R * (.96 + .08 * energy) * br, halo = r * 1.9;
    ell(c.x, c.y, halo, halo); fill(radial(c.x, c.y, r * .8, halo, [rgba(P.violet, .22 + .2 * energy), rgba(P.violet, 0)]));
    ell(c.x, c.y, r, r); fill(radial(c.x - r * .35, c.y - r * .4, 0, r * 1.6, [rgba(softWhite), rgba(nacre), rgba(icyPearl), rgba(dusk)])); stroke(rgba(P.icy, .8), 1.2);
    const ph = moving ? time * .12 : .6; ctx.beginPath(); for (let k = 0; k <= 120; k++) { const t = k / 120 * TAU, x = c.x + r * .6 * Math.sin(3 * t + ph), y = c.y + r * .6 * Math.sin(2 * t); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } stroke(rgba(P.violet, .55), .9);
    for (let k = 0; k < 7; k++) { const t = k / 7 * TAU; orb({ x: c.x + r * .6 * Math.sin(3 * t + ph), y: c.y + r * .6 * Math.sin(2 * t) }, r * .035, softWhite, .5 + .4 * energy); }
    rotEll(c.x + r * .06, c.y - r * .04, r * 1.6, r * .42, .32); stroke(rgba(P.pearl, .45), .9); }
}

// The melody groups' own atmospheres: yoga, kids, nature, focus, calm.
const GOLD = [.96, .82, .44], JADE = [.41, .72, .67], CEL = [.58, .5, .75], LEAF = [.45, .78, .52];
const BUB = [[1, .62, .76], [1, .88, .42], [.48, .86, .98], [.68, .92, .54], [.78, .68, .95]];
function groupAnimation(ctx, g, w, h, c, time, energy, notes, moving, ell, fill, stroke, rgba) {
  if (g === "yoga") {
    const bc = moving ? Math.sin(time * .4) : 0, br = Math.min(w, h) * .14 * (1 + .18 * bc + .12 * energy);
    if (moving) for (let i = 0; i < 4; i++) { const sd = i * 1.618, bx = w * (.2 + .6 * i / 3), ph = time * (.08 + .03 * Math.sin(sd * 3)) + sd; ctx.beginPath();
      for (let s = 0; s <= 12; s++) { const p = s / 12, x = bx + Math.sin(ph * 4 + p * 6) * 16, y = h * (1 - p); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      const gr = ctx.createLinearGradient(bx, h, bx, 0); gr.addColorStop(0, rgba(JADE, 0)); gr.addColorStop(.33, rgba(JADE, .18)); gr.addColorStop(.66, rgba(CEL, .22)); gr.addColorStop(1, rgba(CEL, 0)); ctx.lineCap = "round"; stroke(gr, 2.2); }
    for (let k = 0; k < 3; k++) { const pr = fmod(time * .12 + k * .33, 1), r = br * (.8 + pr * 1.8); ell(c.x, c.y, r, r); stroke(rgba(JADE, Math.max(0, (1 - pr) * .35 * (.8 + .3 * bc))), 1.5); }
    const pl = br * (1.1 + .25 * bc), pw = br * .38, al = .18 + .14 * bc;
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + time * .05, tip = { x: c.x + Math.cos(an) * pl, y: c.y + Math.sin(an) * pl }, pe = an + Math.PI / 2, cd = pl * .5;
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.quadraticCurveTo(c.x + Math.cos(an) * cd + Math.cos(pe) * pw, c.y + Math.sin(an) * cd + Math.sin(pe) * pw, tip.x, tip.y);
      ctx.quadraticCurveTo(c.x + Math.cos(an) * cd - Math.cos(pe) * pw, c.y + Math.sin(an) * cd - Math.sin(pe) * pw, c.x, c.y);
      const gr = ctx.createLinearGradient(c.x, c.y, tip.x, tip.y); gr.addColorStop(0, rgba(GOLD, al * .7)); gr.addColorStop(.5, rgba(JADE, al * .4)); gr.addColorStop(1, rgba(JADE, 0)); fill(gr); stroke(rgba(GOLD, al * .9), 1.2); }
  } else if (g === "kids") {
    for (let i = 0; i < 5; i++) { const sd = i * 3.14, x = w * (.1 + .8 * i / 4), y = h * (.15 + .45 * Math.abs(Math.sin(sd * 2))) + (moving ? Math.sin(time * 3 + sd) * 10 : 0), r = 8 + 4 * (Math.sin(sd * 5) * .5 + .5); ctx.beginPath();
      for (let p = 0; p < 10; p++) { const an = p / 10 * TAU - Math.PI / 2 + (moving ? time * .5 : 0), rr = p % 2 ? r * .45 : r; p ? ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : ctx.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); fill(rgba(BUB[(i + 1) % 5], .5)); }
    for (let i = 0; i < 10; i++) { const sd = i * 2.37, col = BUB[i % 5], fall = fmod(sd * .2 + (moving ? time * (.06 + .04 * (Math.sin(sd * 4) + 1)) : 0), 1.1), y = h * (1.05 - fall), x = w * (.08 + .84 * fmod(sd * 13, 1)) + (moving ? Math.sin(time * 2.5 + sd * 3) * 12 : 0), r = 12 + 16 * (Math.sin(sd * 7) * .5 + .5) * (.8 + .4 * energy);
      ell(x, y, r, r); fill(rgba(col, .12)); stroke(rgba(col, .45), 1.8); ctx.beginPath(); ctx.arc(x, y, r * .65, 200 * Math.PI / 180, 260 * Math.PI / 180); ctx.lineCap = "round"; stroke("rgba(255,255,255,.7)", 1.6); }
    notes.slice(-6).forEach((n, idx) => { const age = time - n.time; if (age < 0 || age >= 1.2) return; const pr = age / 1.2, ox = w * (.2 + .6 * n.row / 16), oy = h * .5;
      for (let p = 0; p < 8; p++) { const an = p / 8 * TAU + idx * 4.2; ell(ox + Math.cos(an) * pr * 60, oy + Math.sin(an) * pr * 60, 2.5, 2.5); fill(rgba(BUB[p % 5], (1 - pr) * .8)); } });
  } else if (g === "nature" && moving) {
    for (let i = 0; i < 12; i++) { const sd = i * 1.87, x = (fmod(sd * .3 + time * (.05 + .02 * Math.sin(sd * 3)), 1.2) - .1) * w, y = h * (.2 + .6 * Math.abs(Math.sin(sd * 5))) + Math.sin(time * 1.5 + sd) * 14, r = 5 + 3 * Math.abs(Math.sin(sd * 2)); ell(x, y, r, r * .5); fill(rgba(LEAF, .28)); }
  } else if (g === "focus") {
    for (let i = 0; i < 4; i++) { const r = 60 + i * 32 + (moving ? Math.sin(time * .8 + i) * 4 : 0); ell(c.x, c.y, r, r); stroke(rgba(P.icy, .15 + .15 * energy), 1, [4, 6]); }
  } else if (g === "calm" && moving) {
    for (let k = 0; k < 3; k++) { const pr = fmod(time * .08 + k * .33, 1), r = Math.min(w, h) * .15 + pr * w * .35; ell(c.x, c.y, r, r); stroke(rgba(P.violet, Math.max(0, (1 - pr) * .22)), 1.8); }
  }
}
