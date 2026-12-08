/* The app's Tongue Drum from above (TongueDrumPicture, TongueDrumShapes): steel shell, eleven tongues climbing in a
   zigzag from big and low at the bottom to small and high at the top, each in its row colour, glowing when struck. */
import { spectrum, rgba } from "./visualizer.js";
import { GRID_ORDER } from "./audio/drums.js";

const N = 11, TAU = Math.PI * 2;
const geo = (t, R) => {                                   // TongueGeometry
  const f = t / (N - 1), side = t % 2 === 0 ? 1 : -1, ang = (90 + side * Math.floor((t + 1) / 2) * 360 / N) * Math.PI / 180;
  const len = R * (.5 - .18 * f), wid = R * (.27 - .08 * f), d = R * .93 - len / 2;
  return { ang, len, wid, cx: R + Math.cos(ang) * d, cy: R + Math.sin(ang) * d };
};

/** Mounts the drum on `canvas`; `onTongue(row)` plays it. Returns {strike(tongue)}. */
export function mountTongue(canvas, onTongue) {
  const lit = new Map(); let raf = 0;
  const size = () => { const s = Math.min(canvas.clientWidth, canvas.clientHeight), dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(canvas.clientWidth * dpr)) { canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr); }
    return { s, dpr, ox: (canvas.clientWidth - s) / 2, oy: (canvas.clientHeight - s) / 2 }; };
  function draw() {
    raf = 0; const { s, dpr, ox, oy } = size(), R = s / 2 * .96, c = canvas.getContext("2d"), now = performance.now() / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight); c.translate(ox + s / 2 - R, oy + s / 2 - R);
    // Shell: steel dome, sheen, icy-to-violet rim, soft glow.
    c.save(); c.shadowColor = "rgba(156,203,255,.28)"; c.shadowBlur = 14; c.shadowOffsetY = -2;
    let g = c.createRadialGradient(R * .9, R * .64, 6, R * .9, R * .64, 240 * R / 200); g.addColorStop(0, "rgb(64,71,97)"); g.addColorStop(.5, "rgb(36,41,61)"); g.addColorStop(1, "rgb(20,23,36)");
    c.beginPath(); c.arc(R, R, R, 0, TAU); c.fillStyle = g; c.fill(); c.restore();
    g = c.createLinearGradient(0, 0, 0, 2 * R); g.addColorStop(0, "rgba(255,255,255,.11)"); g.addColorStop(.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.28)");
    c.beginPath(); c.arc(R, R, R - 3, 0, TAU); c.fillStyle = g; c.fill();
    g = c.createLinearGradient(0, 0, 0, 2 * R); g.addColorStop(0, "rgb(156,203,255)"); g.addColorStop(.5, "rgb(148,138,255)"); g.addColorStop(1, "rgb(163,92,250)");
    c.beginPath(); c.arc(R, R, R - 1.25, 0, TAU); c.strokeStyle = g; c.lineWidth = 2.5; c.stroke();
    let busy = false;
    for (let t = 0; t < N; t++) {
      const q = geo(t, R), col = spectrum(t / (N - 1)), until = lit.get(t) || 0, on = now < until; if (on) busy = true;
      // A struck tongue swells and dips toward the middle on its cut, like a diving board (spring ~140 ms).
      const a = on ? 1 : Math.max(0, 1 - (now - until) / .14); if (a > 0) busy = true;
      c.save(); c.translate(q.cx, q.cy); c.rotate(q.ang); c.scale(1 + .07 * a, 1 + .07 * a); c.translate(-q.wid * .1 * a, 0);
      const L = q.len, W = q.wid, x0 = -L / 2, y0 = -W / 2, tip = W / 2;
      const shape = () => { c.beginPath(); c.moveTo(x0 + tip, y0); c.lineTo(x0 + L - 3, y0); c.quadraticCurveTo(x0 + L, y0, x0 + L, y0 + 3); c.lineTo(x0 + L, y0 + W - 3);
        c.quadraticCurveTo(x0 + L, y0 + W, x0 + L - 3, y0 + W); c.lineTo(x0 + tip, y0 + W); c.arc(x0 + tip, 0, tip, Math.PI / 2, Math.PI * 1.5); c.closePath(); };
      c.shadowColor = rgba(col, on ? .95 : .18); c.shadowBlur = on ? 14 : 4; shape();
      if (on) { g = c.createRadialGradient(x0, 0, 2, x0, 0, L); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(.5, rgba(col)); g.addColorStop(1, rgba(col, .75)); }
      else { g = c.createLinearGradient(x0, 0, x0 + L, 0); g.addColorStop(0, "rgb(69,77,107)"); g.addColorStop(1, "rgb(41,46,69)"); }
      c.fillStyle = g; c.fill(); c.shadowBlur = 0;
      if (!on) { g = c.createRadialGradient(x0, 0, 2, x0, 0, L * .9); g.addColorStop(0, rgba(col, .34)); g.addColorStop(1, rgba(col, .08)); c.fillStyle = g; shape(); c.fill(); }
      shape(); c.strokeStyle = on ? "rgba(255,255,255,.85)" : "rgba(0,0,0,.75)"; c.lineWidth = on ? 2 : 1.5; c.stroke();
      const dr = Math.max(4, W * .11) / 2; c.beginPath(); c.arc(x0 + L - W * .16 - dr, 0, dr, 0, TAU); c.shadowColor = on ? "#fff" : rgba(col, .9); c.shadowBlur = on ? 5 : 3; c.fillStyle = on ? "#fff" : rgba(col, .85); c.fill(); c.shadowBlur = 0;
      c.translate(x0 + W / 2, 0); c.rotate(-q.ang); c.fillStyle = on ? "#090B10" : "rgba(255,255,255,.92)"; c.font = `800 ${Math.max(10, W * .4)}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
      c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(t + 1), 0, 1);
      c.restore();
    }
    // Centre medallion with a recessed inner ring.
    const m = R * .22; g = c.createRadialGradient(R - m * .2, R - m * .3, 2, R - m * .2, R - m * .3, m * 1.2); g.addColorStop(0, "rgb(71,79,107)"); g.addColorStop(1, "rgb(36,41,61)");
    c.beginPath(); c.arc(R, R, m, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 1.2; c.stroke();
    c.beginPath(); c.arc(R, R, m * .68, 0, TAU); c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 1.5; c.stroke();
    if (busy && !document.hidden) raf = requestAnimationFrame(draw);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
  function strike(t) { lit.set(t, performance.now() / 1000 + .35); onTongue(GRID_ORDER[t]); wake(); }
  // A tap lands on the tongue whose shape (plus a little slop past the tip and sides) holds the point.
  canvas.addEventListener("pointerdown", e => {
    const r = canvas.getBoundingClientRect(), { s, ox, oy } = size(), R = s / 2 * .96, px = e.clientX - r.left - (ox + s / 2 - R), py = e.clientY - r.top - (oy + s / 2 - R);
    for (let t = 0; t < N; t++) { const q = geo(t, R), dx = px - q.cx, dy = py - q.cy, u = dx * Math.cos(-q.ang) - dy * Math.sin(-q.ang), v = dx * Math.sin(-q.ang) + dy * Math.cos(-q.ang);
      if (u > -q.len / 2 - R * .04 && u < q.len / 2 && Math.abs(v) < q.wid / 2 + R * .03) { e.preventDefault(); strike(t); return; } }
  });
  new ResizeObserver(wake).observe(canvas); wake();
  return { strike };
}
