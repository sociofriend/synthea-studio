/* Struck, plucked and held voices: StrikeGenerator, StrikePool, InstrumentGenerator, PluckPool and SustainPool ported 1:1. */
import { RandomSource, Declicker, SVF, Wavetable, Music, STEPS, ROWS } from "./dsp.js";
export const INSTR = ["bell", "chime", "kalimba", "softKey", "bowl", "musicBox", "piano", "guitar", "violin", "cello", "saxophone"];
export const sp = (r, a, d) => ({ ratio: r, amp: a, decay: d });
export const PARTIALS = {
  bell: [sp(.5, .5, 4), sp(1, 1, 3), sp(1.19, .35, 2), sp(1.5, .3, 1.8), sp(2, .4, 1.5), sp(2.74, .2, 1), sp(3, .12, .8)],
  chime: [sp(1, 1, 3.5), sp(2.76, .45, 1.6), sp(5.4, .25, .8), sp(8.93, .12, .4)],
  kalimba: [sp(1, 1, 1.3), sp(2, .08, .5), sp(6, .18, .12)],
  softKey: [sp(1, 1, 1.8), sp(2, .35, 1), sp(3, .12, .6), sp(4, .06, .4)],
  bowl: [sp(1, 1, 9), sp(1.004, .6, 9), sp(2.71, .4, 5), sp(5.13, .18, 2.5), sp(8.2, .08, 1.2)],
  musicBox: [sp(1, 1, 2.2), sp(2, .3, 1), sp(4.2, .15, .4), sp(5.4, .1, .3)],
  piano: [sp(1, 1, 3.5), sp(2.002, .55, 2.6), sp(3.007, .32, 2), sp(4.013, .22, 1.6), sp(5.02, .14, 1.2), sp(6.03, .09, .9), sp(7.04, .05, .7), sp(8.05, .03, .5)],
};
export const attackSeconds = i => i === "bowl" ? .02 : i === "musicBox" ? .001 : .002;
export const BASE_MIDI = { guitar: 52, saxophone: 55, violin: 67, cello: 43 };
export const baseMIDI = i => BASE_MIDI[i] ?? 60;
export const SEMI = [0, 2, 4, 5, 7, 9, 11, 12];
export const RealNotes = {
  semitones: row => row <= 0 ? 0 : row >= 7 ? 12 : SEMI[row],
  plain(row, oct, base) { return 60 + 12 * (oct + Math.round((base - 60) / 12)) + this.semitones(row); },
  midi(row, oct, base, root, ladder) { const st = row <= 0 ? ladder[0] : row >= ladder.length ? 12 : ladder[row], pc = ((root % 12) + 12) % 12; return this.plain(row, oct, base) - this.semitones(row) + st + (pc > 6 ? pc - 12 : pc); },
  twelve(row, oct, base, root) { const pc = ((root % 12) + 12) % 12; return this.plain(0, oct, base) + (pc > 6 ? pc - 12 : pc) + Math.max(row, 0); },
};

export class StrikePool {
  constructor(sr) { this.sr = sr; this.v = Array.from({ length: 16 }, () => ({ n: 0, ph: new Float32Array(8), inc: new Float32Array(8), amp: new Float32Array(8), dec: new Float32Array(8), gL: 0, gR: 0, att: 0, attStep: 0, lastL: 0, lastR: 0, level: 0 }));
    this.dc = new Declicker(sr); this.scratch = new Float32Array(512); }
  strike(freq, vel, pan, instr, bright, sustain = 1) {
    const v = this.free(); if (v.n > 0) this.dc.absorb(v.lastL, v.lastR); const tilt = .5 + bright; let n = 0;
    (PARTIALS[instr] || []).forEach((p, i) => { if (n >= 8) return; const f = freq * p.ratio; if (f >= this.sr * .45) return;
      v.ph[n] = 0; v.inc[n] = f / this.sr; v.amp[n] = p.amp * vel * Math.pow(tilt, i * .5); v.dec[n] = Math.pow(.001, 1 / (p.decay * sustain * this.sr)); n++; });
    const a = (Math.min(Math.max(pan, -1), 1) + 1) * Math.PI / 4; v.gL = Math.cos(a) * .35; v.gR = Math.sin(a) * .35; v.att = 0; v.attStep = 1 / (attackSeconds(instr) * this.sr); v.n = n; v.level = vel;
  }
  render(frames, L, R, o = 0) { for (let off = 0; off < frames;) { const n = Math.min(frames - off, 512); this.chunk(n, L, R, o + off); off += n; } this.dc.render(frames, L, R, o); }
  chunk(frames, L, R, o) { const sine = Wavetable.sine, sc = this.scratch;
    for (const v of this.v) { if (v.n <= 0) continue; sc.fill(0, 0, frames); let loud = 0, n = v.n;
      for (let p = 0; p < n; p++) { let pos = v.ph[p], g = v.amp[p]; const adv = v.inc[p], f = v.dec[p];
        for (let i = 0; i < frames; i++) { sc[i] += Wavetable.read(sine, pos) * g; g *= f; pos += adv; if (pos >= 1) pos -= 1; }
        v.ph[p] = pos; v.amp[p] = g; loud = Math.max(loud, g); }
      while (n > 0 && v.amp[n - 1] < .0001) n--;
      let env = v.att, oL = 0, oR = 0; for (let i = 0; i < frames; i++) { env = Math.min(1, env + v.attStep); const s = sc[i] * env; oL = s * v.gL; oR = s * v.gR; L[o + i] += oL; R[o + i] += oR; }
      v.att = env; v.lastL = oL; v.lastR = oR; v.level = loud; v.n = loud < .0001 ? 0 : n; } }
  free() { let q = this.v[0]; for (const v of this.v) { if (v.n === 0) return v; if (v.level < q.level) q = v; } return q; }
}

export class StrikeGenerator {
  constructor(mode, sr) { this.mode = mode; this.sr = sr; this.pool = new StrikePool(sr); this.rnd = new RandomSource(); this.until = 0; this.gust = .5; this.walk = 0; }
  get currentStep() { return -1; } seek() {}
  render(frames, L, R, c) { for (let o = 0; o < frames;) { if (this.until <= 0) { this.trigger(c); this.until = Math.max(1, this.until + this.interval(c)); }
    const n = Math.min(frames - o, this.until); this.pool.render(n, L, R, o); this.until -= n; o += n; } }
  poisson(rate) { return Math.trunc(-Math.log(Math.max(this.rnd.unit(), .0001)) / Math.max(rate, .001) * this.sr); }
  interval(c) { const m = this.mode.type; return m === "chimes" ? this.poisson((.15 + 4 * c.density) * (.25 + 1.5 * this.gust)) : m === "bowl" ? this.poisson(.03 + .25 * c.density) : Math.trunc(this.sr * 30 / Math.max(c.tempo, 20)); }
  trigger(c) { const r = this.rnd, n = c.intervals.length, m = this.mode;
    if (m.type === "chimes") { this.gust = Math.min(1, Math.max(0, this.gust + r.bipolar() * .15)); this.deg(r.int(n * 2), 72, r.range(.25, .9), r.range(-.9, .9), "chime", c); }
    else if (m.type === "bowl") { const k = r.int(4), st = k === 2 ? 7 : k === 3 ? 12 : 0; this.hit(48 + c.root + st, r.range(.5, 1), r.range(-.3, .3), "bowl", c); }
    else { if (!(r.unit() < .15 + .7 * c.density)) return; this.walk = Math.min(n * 2 - 1, Math.max(0, this.walk + r.int(5) - 2)); const vel = r.range(.4, .9), pan = r.range(-.5, .5);
      this.deg(this.walk, m.base, vel, pan, m.instrument, c); if (r.unit() < m.harmony) this.deg(this.walk + 2, m.base, vel * .7, pan, m.instrument, c); } }
  deg(d, base, vel, pan, instr, c) { this.hit(Music.midi(base + c.root, d, c.intervals), vel, pan, instr, c); }
  hit(midi, vel, pan, instr, c) { this.pool.strike(Music.frequency(midi) * c.pitchRatio, vel, pan, instr, c.tone, .4 + 1.6 * c.character); }
}

export class PluckPool {
  constructor(sr) { this.sr = sr; this.max = Math.trunc(sr / 30) + 2; this.rnd = new RandomSource(); this.dc = new Declicker(sr);
    this.v = Array.from({ length: 8 }, () => ({ line: new Float32Array(this.max), length: 2, index: 0, remaining: 0, prev: 0, fb: 0, blend: .5, gL: 0, gR: 0, lastL: 0, lastR: 0 })); }
  pluck(freq, vel, pan, bright, ring) { let v = this.v[0]; for (const x of this.v) { if (x.remaining === 0) { v = x; break; } if (x.remaining < v.remaining) v = x; }
    if (v.remaining > 0) this.dc.absorb(v.lastL, v.lastR); const size = Math.min(Math.max(Math.trunc(this.sr / Math.max(freq, 30)), 2), this.max), soft = .15 + .75 * (1 - bright); let sm = 0;
    for (let i = 0; i < size; i++) { sm += (this.rnd.bipolar() - sm) * (1 - soft); v.line[i] = sm * vel; }
    const a = (Math.min(Math.max(pan, -1), 1) + 1) * Math.PI / 4; Object.assign(v, { length: size, index: 0, prev: 0, fb: .990 + .0095 * Math.min(Math.max(ring, 0), 1), blend: .5 + .3 * bright, gL: Math.cos(a) * .5, gR: Math.sin(a) * .5, remaining: Math.trunc(this.sr * (2 + 6 * ring)), lastL: 0, lastR: 0 }); }
  render(frames, L, R, o = 0) { const fs = Math.trunc(this.sr * .01);
    for (const v of this.v) { if (v.remaining <= 0) continue; let pos = v.index, last = v.prev, oL = 0, oR = 0; const ln = v.line, g = v.fb, s = v.blend;
      for (let i = 0; i < frames; i++) { const cur = ln[pos]; ln[pos] = g * (s * cur + (1 - s) * last); last = cur; if (++pos >= v.length) pos = 0;
        const left = v.remaining - i, fade = left < fs ? Math.max(left, 0) / fs : 1; oL = cur * v.gL * fade; oR = cur * v.gR * fade; L[o + i] += oL; R[o + i] += oR; }
      v.lastL = oL; v.lastR = oR; v.index = pos; v.prev = last; v.remaining = Math.max(0, v.remaining - frames); }
    this.dc.render(frames, L, R, o); }
}

export class SustainPool {
  constructor(sr) { this.sr = sr; this.release = Math.exp(-1 / (.25 * sr)); this.vibDelay = Math.trunc(.25 * sr); this.dc = new Declicker(sr); this.rnd = new RandomSource(); this.v = Array.from({ length: 6 }, () => ({ active: false })); }
  static saw(ph, inc) { let v = 2 * ph - 1; if (ph < inc) { const t = ph / inc; v -= t + t - t * t - 1; } else if (ph > 1 - inc) { const t = (ph - 1) / inc; v -= t * t + t + t + 1; } return v; }
  start(freq, vel, pan, instr, bright, hold) {
    let best = this.v[0], score = Infinity; for (const x of this.v) { if (!x.active) { best = x; score = -1; break; } const s = x.env + (x.hold > 0 ? 1 : 0); if (s < score) { best = x; score = s; } }
    if (best.active) this.dc.absorb(best.lastL, best.lastR);
    const cfg = instr === "cello" ? [[[140, 2], [520, 2], [1500, 1.5]], .12, .03, .22, 5, false] : instr === "saxophone" ? [[[520, 3], [1450, 3], [2700, 2]], .05, .07, .15, 4.8, true] : [[[290, 2], [1050, 2], [2900, 1.5]], .08, .025, .25, 5.6, false];
    const a = (Math.min(Math.max(pan, -1), 1) + 1) * Math.PI / 4, v = { active: true, reed: cfg[5], ph: 0, inc: freq / this.sr, vibPh: 0, age: 0, hold, env: 0, vel, gL: Math.cos(a) * .22, gR: Math.sin(a) * .22, lastL: 0, lastR: 0,
      noise: cfg[2], vibDepth: cfg[3], vibRate: cfg[4], attStep: 1 / (cfg[1] * this.sr), b1: new SVF(), b2: new SVF(), b3: new SVF(), tone: new SVF() };
    v.b1.set(...cfg[0][0], this.sr); v.b2.set(...cfg[0][1], this.sr); v.b3.set(...cfg[0][2], this.sr); v.tone.set(Math.min(freq * (3 + 12 * bright), 12000), .7, this.sr);
    this.v[this.v.indexOf(best)] = v;
  }
  render(frames, L, R, o = 0) { const sine = Wavetable.sine, r = this.rnd;
    for (const v of this.v) { if (!v.active) continue; const vs = v.vibRate / this.sr;
      for (let i = 0; i < frames; i++) { const amt = Math.min(1, Math.max(0, (v.age - this.vibDelay) / this.vibDelay)), semis = Wavetable.read(sine, v.vibPh) * v.vibDepth * amt;
        v.vibPh += vs; if (v.vibPh >= 1) v.vibPh -= 1; const inc = v.inc * (1 + semis * .0578); v.ph += inc; if (v.ph >= 1) v.ph -= 1;
        let w = SustainPool.saw(v.ph, inc); if (v.reed) { let sh = v.ph + .5; if (sh >= 1) sh -= 1; w = w * .45 + (w - SustainPool.saw(sh, inc)) * .4; }
        const src = w + r.bipolar() * v.noise, body = src * .2 + v.b1.process(src).band * .8 + v.b2.process(src).band * .6 + v.b3.process(src).band * .35, s = v.tone.process(body).low;
        if (v.hold > 0) { v.env = Math.min(1, v.env + v.attStep); v.hold--; } else v.env *= this.release;
        const out = s * v.env * v.vel; v.lastL = out * v.gL; v.lastR = out * v.gR; L[o + i] += v.lastL; R[o + i] += v.lastR; v.age++; }
      if (v.hold <= 0 && v.env < .0005) v.active = false; }
    this.dc.render(frames, L, R, o); }
}

export class InstrumentGenerator {
  constructor(fixed, sr) { this.fixed = fixed; this.sr = sr; const fam = fixed && InstrumentGenerator.family(fixed);
    this.strikes = !fam || fam === "struck" ? new StrikePool(sr) : null; this.plucks = !fam || fam === "plucked" ? new PluckPool(sr) : null; this.held = !fam || fam === "held" ? new SustainPool(sr) : null;
    this.rnd = new RandomSource(); this.until = 0; this.currentStep = -1; this.part = 7; }
  static family(i) { return i === "guitar" ? "plucked" : ["violin", "cello", "saxophone"].includes(i) ? "held" : "struck"; }
  render(frames, L, R, c) { for (let o = 0; o < frames;) { if (this.until <= 0) this.advance(c); const n = Math.min(frames - o, Math.max(this.until, 1));
    this.strikes?.render(n, L, R, o); this.plucks?.render(n, L, R, o); this.held?.render(n, L, R, o); this.until -= n; o += n; } }
  seek(block) { this.currentStep = Math.trunc(Math.max(block, 0) * 8) % STEPS - 1; this.part = 7; this.until = 0; }
  advance(c) { if (++this.part >= 8) this.part = 0; if (this.part === 0) this.currentStep = (this.currentStep + 1) % STEPS;
    const ss = Math.trunc(this.sr * 30 / Math.max(c.tempo, 20)); this.until += Math.max(1, Math.trunc(ss * (this.part + 1) / 8) - Math.trunc(ss * this.part / 8));
    const bit = 1 << this.part, instr = this.fixed || c.instrument, rows = c.twelveKeys ? 13 : ROWS;
    for (let row = 0; row < rows; row++) { const notes = c.parts(row, this.currentStep); if (!(notes & bit) || !(this.rnd.unit() < c.density + .001)) continue;
      const midi = c.twelveKeys ? RealNotes.twelve(row, 0, baseMIDI(instr), c.root) : c.realNotes ? RealNotes.midi(row, 0, baseMIDI(instr), c.root, c.ladder) : Music.midi(baseMIDI(instr) + c.root, row, c.intervals);
      const f = Music.frequency(midi) * c.pitchRatio, vel = this.rnd.range(.65, .85), pan = this.rnd.range(-.2, .2), fam = InstrumentGenerator.family(instr);
      if (fam === "plucked") this.plucks?.pluck(f, vel, pan, c.tone, c.character);
      else if (fam === "held") this.held?.start(f, vel, pan, instr, c.tone, notes > 1 ? Math.max(1, Math.trunc(ss / 8)) : (1 + Math.trunc(c.character * 7)) * ss);
      else this.strikes?.strike(f, vel, pan, instr, c.tone, .4 + 1.6 * c.character); } }
}
