/* Aethéa's DSP building blocks, ported from Audio/DSP.swift. Runs in the AudioWorklet scope (no imports there:
   the worklet file concatenates these parts at load). Float32 maths, same constants as the app. */
export class RandomSource {
  constructor(seed) { this.s = (seed >>> 0) || ((Math.random() * 0xffffffff) >>> 0) || 1; }
  next() { let s = this.s; s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; this.s = s; return s; }
  unit() { return (this.next() >>> 8) * (1 / 16777216); }
  bipolar() { return this.unit() * 2 - 1; }
  range(a, b) { return a + (b - a) * this.unit(); }
  int(below) { return this.next() % Math.max(below, 1); }
}
export class OnePoleLowpass {
  constructor() { this.y = 0; this.a = 1; }
  setCutoff(hz, sr) { const c = Math.min(Math.max(hz, 10), sr * .45); this.a = 1 - Math.exp(-2 * Math.PI * c / sr); }
  process(x) { this.y += this.a * (x - this.y); return this.y; }
}
/** Cytomic state-variable filter; process() fills .low .band .high. */
export class SVF {
  constructor() { this.ic1 = 0; this.ic2 = 0; this.a1 = 0; this.a2 = 0; this.a3 = 0; this.k = 1; this.low = 0; this.band = 0; this.high = 0; }
  set(cutoff, q, sr) { const g = Math.tan(Math.PI * Math.min(Math.max(cutoff, 20), sr * .45) / sr); this.k = 1 / Math.max(q, .1); this.a1 = 1 / (1 + g * (g + this.k)); this.a2 = g * this.a1; this.a3 = g * this.a2; }
  process(v0) { const v3 = v0 - this.ic2, v1 = this.a1 * this.ic1 + this.a2 * v3, v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
    this.ic1 = 2 * v1 - this.ic1; this.ic2 = 2 * v2 - this.ic2; this.low = v2; this.band = this.k * v1; this.high = v0 - this.k * v1 - v2; return this; }
}
export class PinkNoise { constructor() { this.b0 = 0; this.b1 = 0; this.b2 = 0; }
  process(w) { this.b0 = .99765 * this.b0 + w * .0990460; this.b1 = .96300 * this.b1 + w * .2965164; this.b2 = .57000 * this.b2 + w * 1.0526913; return (this.b0 + this.b1 + this.b2 + w * .1848) * .11; } }
export class BrownNoise { constructor() { this.v = 0; } process(w) { this.v = (this.v + .02 * w) / 1.02; return this.v * 3.5; } }
export class Drift {
  constructor(lo, hi) { this.lo = lo; this.hi = hi; this.value = (lo + hi) / 2; this.target = this.value; this.countdown = 0; }
  advance(frames, sr, interval, glide, rnd) {
    this.countdown -= frames;
    if (this.countdown <= 0) { this.target = rnd.range(this.lo, this.hi); this.countdown = Math.trunc(Math.max(interval, .05) * sr * rnd.range(.5, 1.5)); }
    this.value += (this.target - this.value) * (1 - Math.exp(-frames / (glide * sr)));
  }
}
export class Declicker {
  constructor(sr) { this.l = 0; this.r = 0; this.fade = Math.exp(-1 / (.005 * sr)); }
  absorb(l, r) { this.l += l; this.r += r; }
  render(n, L, R, o = 0) { if (Math.abs(this.l) <= 1e-6 && Math.abs(this.r) <= 1e-6) { this.l = this.r = 0; return; }
    for (let i = 0; i < n; i++) { L[o + i] += this.l; R[o + i] += this.r; this.l *= this.fade; this.r *= this.fade; } }
}
export const Wavetable = (() => {
  const size = 4096;
  const make = h => { const t = new Float32Array(size + 1); let peak = 0; for (let i = 0; i <= size; i++) { let v = 0; for (const [n, a] of h) v += a * Math.sin(2 * Math.PI * n * i / size); t[i] = v; peak = Math.max(peak, Math.abs(v)); } for (let i = 0; i <= size; i++) t[i] /= peak; return t; };
  const range = n => Array.from({ length: n }, (_, i) => i + 1);
  return { size, sine: make([[1, 1]]), warm: make(range(6).map(n => [n, 1 / (n * n)])), bright: make(range(12).map(n => [n, 1 / n])),
    read(t, ph) { const p = ph * size, i = p | 0, f = p - i; return t[i] + f * (t[i + 1] - t[i]); } };
})();
export const MOODS = ["bright", "calm", "dreamy", "mellow", "wistful", "dark"];
export const SCALES = [[0, 2, 4, 7, 9], [0, 2, 4, 5, 7, 9, 11], [0, 2, 4, 6, 7, 9, 11], [0, 2, 3, 5, 7, 9, 10], [0, 3, 5, 7, 10], [0, 2, 3, 5, 7, 8, 10]];
export const LADDERS = [[0, 2, 4, 5, 7, 9, 11], [0, 2, 4, 5, 7, 9, 11], [0, 2, 4, 6, 7, 9, 11], [0, 2, 3, 5, 7, 9, 10], [0, 2, 3, 5, 7, 8, 10], [0, 2, 3, 5, 7, 8, 10]];
export const Music = {
  frequency: midi => 440 * Math.pow(2, (midi - 69) / 12),
  midi(base, degree, iv) { const n = iv.length, oct = degree >= 0 ? Math.trunc(degree / n) : Math.trunc((degree - n + 1) / n); return base + oct * 12 + iv[degree - oct * n]; },
};
export const STEPS = 16, ROWS = 8;
