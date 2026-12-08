/* The Listen picture following the engine (VisualizerViewModel): smoothed levels and the notes that light up,
   shared by the live stage and the MP4 export so both draw the same thing. */
import { tint, usesGrid } from "./kinds.js";

const STEPS = 16, ROWS = 8;
export function visualLayers(m) {
  return m.layers.map((l, i) => ({ id: i, kind: l.kind, tint: tint(l.kind), drum: l.kind === "beats",
    grid: usesGrid(l.kind) ? Array.from({ length: l.kind === "beats" ? 11 : ROWS }, (_, r) => Array.from({ length: STEPS }, (_, s) => l.cells.includes(r * STEPS + s))) : null }));
}

export class Follower {
  constructor() { this.smoothed = []; this.events = []; this.lastSteps = new Map(); this.lastT = 0; }
  reset() { this.events.length = 0; this.lastSteps.clear(); }
  /** One frame of melody `m` at `t` seconds from the engine's report `f`; `sounding` while it plays, `moving` while it animates. */
  frame(m, f, t, sounding, moving) {
    const { smoothed, events, lastSteps } = this, layers = m ? visualLayers(m) : [];
    // Levels: quick to rise, slow to fall (VisualizerViewModel.smoothedLevels).
    const dt = this.lastT ? Math.min(Math.max(t - this.lastT, 0), .25) : 0; this.lastT = t;
    layers.forEach((_, i) => { const target = sounding ? Math.min(1, Math.sqrt(Math.max(f.levels[i] || 0, 0))) : 0, cur = smoothed[i] ?? target;
      smoothed[i] = cur + (target - cur) * (1 - Math.exp(-(target > cur ? 4 : 1.2) * dt)); });
    const steps = layers.map((_, i) => sounding ? (f.steps[i] ?? -1) : -1);
    if (moving) { m.layers.forEach((l, i) => { const s = steps[i]; if (!usesGrid(l.kind) || s < 0 || s === lastSteps.get(i)) return; lastSteps.set(i, s);
        const rows = l.kind === "beats" ? 11 : ROWS; for (let r = 0; r < rows; r++) if (l.cells.includes(r * STEPS + s)) events.push({ layer: i, row: Math.min(r, ROWS - 1), time: t, drum: l.kind === "beats" }); });
      while (events.length && t - events[0].time > 2.4) events.shift(); if (events.length > 96) events.splice(0, events.length - 96); }
    return { layers, levels: smoothed.slice(0, layers.length), steps, notes: moving ? events : [], mood: m?.mood, time: t, moving };
  }
}
