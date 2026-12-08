/* A sound's own small animated picture, ported from SoundVisual.swift / SoundVisualDrawing.swift (VisualPainter). */
import { P, rgba, noteColor } from "./visualizer.js";
import { tint } from "./kinds.js";
const seed = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const fmod = (a, b) => a - b * Math.trunc(a / b), TAU = Math.PI * 2;

export function drawSound(ctx, kind, time, w, h) {
  const col = tint(kind), sc = v => v * Math.max(1, w / Math.max(h * 1.6, 1)), cnt = n => Math.trunc(sc(n));
  ctx.fillStyle = rgba(col, .12); ctx.fillRect(0, 0, w, h);
  const line = (pts, style, lw, cap) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.lineCap = cap || "butt"; ctx.stroke(); };
  const dot = (x, y, rx, ry, style) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = style; ctx.fill(); };
  const waves = (speed, cycles, amp, jag) => { for (let s = 0; s < 3; s++) { const pts = []; for (let x = 0; x <= w; x += 2) { const p = x / Math.max(w, 1);
    pts.push([x, h / 2 + (Math.sin(p * cycles * TAU + time * speed + s * 1.3) * (1 - s * .25) + Math.sin(p * 57 + time * 13 + s) * jag * .25) * amp * h * .35]); } line(pts, rgba(col, .9 - s * .25), 2); } };
  const grain = (per, r) => { const n = Math.max(12, Math.trunc(w * h * per)); for (let i = 0; i < Math.min(n, 600); i++) {
    dot(fmod(seed(i, 1) + time * .03 * (seed(i, 6) - .5), 1) * w, seed(i, 2) * h, r, r, rgba(col, .35 + .65 * Math.abs(Math.sin(time * (3 + seed(i, 3) * 5) + seed(i, 4) * 6)))); } };
  const particles = (n, speed, dir) => { for (let i = 0; i < n; i++) { const tr = fmod(seed(i, 2) + time * speed * (.6 + seed(i, 3)), 1), y = (dir > 0 ? tr : 1 - tr) * h, r = 1.5 + seed(i, 4) * 2;
    dot(seed(i, 1) * w, y + (dir > 0 ? 0 : 0), r, r * (dir > 0 ? 2 : 1), rgba(col, .5 + .5 * seed(i, 5))); } };
  const twinkles = n => { for (let i = 0; i < n; i++) { const g = Math.max(0, Math.sin(time * (2 + seed(i, 3) * 4) + seed(i, 4) * 6)), r = 2 + g * 3; dot(seed(i, 1) * w, seed(i, 2) * h, r, r, rgba(col, .25 + .75 * g)); } };
  const strings = (n, th, bowed) => { const spc = h / (n + 1); for (let s = 0; s < n; s++) { const y = spc * (s + 1), e = bowed ? .6 : Math.max(0, Math.sin(time * 1.3 + s * .9)), pts = [];
      for (let x = 0; x <= w; x += 3) pts.push([x, y + Math.sin(x / Math.max(w, 1) * Math.PI) * Math.sin(time * (18 + s * 3)) * e * spc * .3]); line(pts, rgba(col, .45 + .5 * e), th * (1 + (n - s) * .12)); }
    if (bowed) { const x = w * (.5 + .3 * Math.sin(time * .8)); line([[x - h * .5, 2], [x + h * .5, h - 2]], rgba(P.pearl, .7), 2, "round"); } };
  switch (kind) {
    case "whiteNoise": grain(.012, .8); break; case "pinkNoise": grain(.007, 1.3); break; case "brownNoise": grain(.004, 2.2); break;
    case "ocean": for (let l = 0; l < 2; l++) { ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 3) ctx.lineTo(x, h * (.45 + l * .15) + Math.sin(x / Math.max(w, 1) * sc(1.2) * TAU - time * .6 + l * 2) * h * .22); ctx.lineTo(w, h); ctx.closePath(); ctx.fillStyle = rgba(col, .55 - l * .2); ctx.fill(); } break;
    case "wind": for (let i = 0; i < cnt(9); i++) { const y = (.1 + .8 * seed(i, 2)) * h, len = (.15 + .2 * seed(i, 3)) * Math.min(w, h * 4), x = fmod(seed(i, 1) + time * (.15 + .25 * seed(i, 4)), 1.3) * w - len;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len / 2, y + 5, x + len, y - 3); ctx.strokeStyle = rgba(col, .4 + .5 * seed(i, 5)); ctx.lineWidth = 1.5 + seed(i, 6) * 1.5; ctx.lineCap = "round"; ctx.stroke(); } break;
    case "stream": waves(2.5, sc(4), .35, .3); break;
    case "thunder": { const pts = []; for (let x = 0; x <= w; x += 3) pts.push([x, h * .8 + Math.sin(x * .05 + time) * 2 + Math.sin(x * .31) * 1.5]); line(pts, rgba(col, .5), 2);
      const n = Math.max(1, Math.trunc(w / 160)), slot = w / n; for (let i = 0; i < n; i++) { const fl = Math.max(0, Math.sin(time * .7 + seed(i, 3) * 6)); let x = slot * (i + .3 + .4 * seed(i, 1)); const b = [[x, 0]];
        for (let s = 1; s <= 4; s++) { x += (seed(i * 4 + s, 2) - .5) * h * .4; b.push([x, h * .75 * s / 4]); } ctx.lineJoin = "round"; line(b, rgba(col, .3 + .7 * fl), 2, "round"); } break; }
    case "rain": particles(cnt(28), .9, 1); break; case "fireplace": particles(cnt(18), .35, -1); break;
    case "birds": twinkles(cnt(7)); break; case "crickets": twinkles(cnt(14)); break;
    case "warmPad": case "deepDrone": case "shimmer": { const sp = kind === "shimmer" ? .35 : kind === "deepDrone" ? .1 : .18, mr = Math.max(w, h) * .6;
      for (let r = 0; r < 4; r++) { const pr = fmod(time * sp + r / 4, 1), rad = pr * mr; ctx.beginPath(); ctx.arc(w / 2, h / 2, rad, 0, TAU); ctx.strokeStyle = rgba(col, (1 - pr) * .8); ctx.lineWidth = kind === "deepDrone" ? 5 : 2.5; ctx.stroke(); } break; }
    case "guitar": strings(6, 1.2, false); break; case "violin": strings(4, 1.4, true); break; case "cello": strings(4, 2.6, true); break;
    case "saxophone": waves(1.1, sc(1.6), .55, .15); break; case "voice": waves(1.6, sc(2.4), .5, .35); break;
    case "beats": { const n = Math.max(8, Math.trunc(w / 14)), act = Math.trunc(time * 6) % n, cw = w / n; for (let c = 0; c < n; c++) { const on = c === act && time > 0, base = c % 4 === 0 ? .6 : c % 2 === 0 ? .35 : .2, ht = h * Math.min(.9, base + (on ? .3 : 0));
      ctx.beginPath(); ctx.roundRect(cw * c + cw * .2, (h - ht) / 2, cw * .6, ht, Math.min(3, cw * .3)); ctx.fillStyle = rgba(col, on ? 1 : .6); ctx.fill(); } break; }
    default: { const n = Math.max(6, Math.trunc(w / 18)), rate = kind === "singingBowl" ? .6 : kind === "windChimes" ? 5 : kind === "musicBox" ? 4 : 3, act = Math.trunc(time * rate) % n, cw = w / n;
      for (let c = 0; c < n; c++) { const row = Math.trunc(seed(c, kind === "windChimes" ? 9 : 7) * 8), on = c === act && time > 0, r = Math.min(cw, h / 8) * (on ? .75 : .45) * (kind === "singingBowl" ? 1.4 : 1);
        dot(cw * (c + .5), h - (row + .5) * h / 8, r, r, rgba(noteColor(row), on ? 1 : .7)); } }
  }
}
