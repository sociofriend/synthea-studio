/* Noise and nature, calm tones, and creatures: NoiseGenerator, DroneGenerator and CreatureGenerator ported 1:1. */
import { RandomSource, OnePoleLowpass, SVF, PinkNoise, BrownNoise, Drift, Wavetable, Music } from "./dsp.js";
export class NoiseGenerator {
  constructor(texture, sr) {
    Object.assign(this, { texture, sr, rnd: new RandomSource(), pinkL: new PinkNoise(), pinkR: new PinkNoise(), brownL: new BrownNoise(), brownR: new BrownNoise(),
      smoothL: new OnePoleLowpass(), smoothR: new OnePoleLowpass(), fL: new SVF(), fR: new SVF(), motion: new Drift(0, 1), driftL: new Drift(0, 1), driftR: new Drift(0, 1),
      swellRate: 1, swellHeight: 1, dropL: 0, dropR: 0, tLevel: 0, tPeak: 0, tRising: false });
    this.dropDecay = Math.exp(-1 / (.012 * sr)); this.crackleDecay = Math.exp(-1 / (.003 * sr));
    this.swellPhase = this.rnd.unit(); this.tCount = Math.trunc(this.rnd.range(1, 4) * sr);
  }
  get currentStep() { return -1; } seek() {}
  render(frames, L, R, c) {
    for (let o = 0; o < frames;) { const n = Math.min(32, frames - o);
      ({ white: this.noise, pink: this.noise, brown: this.noise, ocean: this.ocean, wind: this.wind, rain: this.rain, stream: this.stream, fire: this.fire, thunder: this.thunder })[this.texture].call(this, n, L, R, o, c); o += n; }
  }
  noise(n, L, R, o, c) { const r = this.rnd; this.motion.advance(n, this.sr, 4, 3, r);
    const cut = 300 * Math.pow(60, c.tone) * c.pitchRatio * (1 - c.density * .7 * this.motion.value); this.smoothL.setCutoff(cut, this.sr); this.smoothR.setCutoff(cut, this.sr);
    for (let i = 0; i < n; i++) { const wl = r.bipolar(), wr = r.bipolar(); let l = wl * .3, rr = wr * .3;
      if (this.texture === "pink") { l = this.pinkL.process(wl); rr = this.pinkR.process(wr); } else if (this.texture === "brown") { l = this.brownL.process(wl) * .7; rr = this.brownR.process(wr) * .7; }
      L[o + i] += this.smoothL.process(l); R[o + i] += this.smoothR.process(rr); } }
  swell(ph) { const s = Math.sin(Math.PI * (ph < 0 ? ph + 1 : ph)); return s * s * this.swellHeight; }
  ocean(n, L, R, o, c) { const r = this.rnd, size = .4 + 1.2 * c.character, eL = this.swell(this.swellPhase) * size, eR = this.swell(this.swellPhase - .06) * size, br = .4 + c.tone;
    this.fL.set((180 + 3000 * eL * br) * c.pitchRatio, .6, this.sr); this.fR.set((180 + 3000 * eR * br) * c.pitchRatio, .6, this.sr);
    const gL = .1 + .9 * eL, gR = .1 + .9 * eR;
    for (let i = 0; i < n; i++) { const wl = r.bipolar(), wr = r.bipolar();
      L[o + i] += this.fL.process(this.pinkL.process(wl) + this.brownL.process(wl) * .4).low * gL; R[o + i] += this.fR.process(this.pinkR.process(wr) + this.brownR.process(wr) * .4).low * gR; }
    this.swellPhase += (.05 + .12 * c.density) * this.swellRate * n / this.sr;
    if (this.swellPhase >= 1) { this.swellPhase -= 1; this.swellHeight = r.range(.45, 1); this.swellRate = r.range(.75, 1.25); } }
  wind(n, L, R, o, c) { const r = this.rnd; this.motion.advance(n, this.sr, 3.5 - 2.5 * c.density, 1.2, r); this.driftL.advance(n, this.sr, 2, 1.5, r); this.driftR.advance(n, this.sr, 2, 1.5, r);
    const gust = 1 - (.2 + .8 * c.character) * (1 - this.motion.value), q = .8 + 5 * c.tone;
    this.fL.set((220 + 900 * this.driftL.value) * c.pitchRatio, q, this.sr); this.fR.set((220 + 900 * this.driftR.value) * c.pitchRatio, q, this.sr);
    for (let i = 0; i < n; i++) { const wl = r.bipolar(), wr = r.bipolar(); L[o + i] += (this.fL.process(wl).band * .6 + this.brownL.process(wl) * .25) * gust; R[o + i] += (this.fR.process(wr).band * .6 + this.brownR.process(wr) * .25) * gust; } }
  rain(n, L, R, o, c) { const r = this.rnd, chance = (4 + 140 * c.density) / this.sr, bed = (1200 + 6000 * c.tone) * c.pitchRatio, dp = (1.6 - c.character) * c.pitchRatio, dl = .6 + .8 * c.character;
    this.smoothL.setCutoff(bed, this.sr); this.smoothR.setCutoff(bed, this.sr);
    for (let i = 0; i < n; i++) { const wl = r.bipolar(), wr = r.bipolar();
      if (r.unit() < chance) { this.dropL = r.range(.3, 1) * dl; this.fL.set(r.range(1800, 7000) * dp, 6, this.sr); }
      if (r.unit() < chance) { this.dropR = r.range(.3, 1) * dl; this.fR.set(r.range(1800, 7000) * dp, 6, this.sr); }
      L[o + i] += this.smoothL.process(wl) * .25 + this.fL.process(wl).band * this.dropL; R[o + i] += this.smoothR.process(wr) * .25 + this.fR.process(wr).band * this.dropR;
      this.dropL *= this.dropDecay; this.dropR *= this.dropDecay; } }
  stream(n, L, R, o, c) { const r = this.rnd, iv = .05 + .15 * (1 - c.density); this.driftL.advance(n, this.sr, iv, .03, r); this.driftR.advance(n, this.sr, iv, .03, r);
    const q = 3 + 4 * c.tone; this.fL.set((350 + 2200 * this.driftL.value) * c.pitchRatio, q, this.sr); this.fR.set((350 + 2200 * this.driftR.value) * c.pitchRatio, q, this.sr);
    this.smoothL.setCutoff(500 * c.pitchRatio, this.sr); this.smoothR.setCutoff(500 * c.pitchRatio, this.sr); const bub = .1 + .7 * c.character, bed = 1 - .6 * c.character;
    for (let i = 0; i < n; i++) { const wl = r.bipolar(), wr = r.bipolar(); L[o + i] += this.fL.process(wl).band * bub + this.smoothL.process(this.pinkL.process(wl)) * bed; R[o + i] += this.fR.process(wr).band * bub + this.smoothR.process(this.pinkR.process(wr)) * bed; } }
  fire(n, L, R, o, c) { const r = this.rnd, chance = (10 + 120 * c.density) / this.sr, br = .5 + c.tone, pop = .5 + 1.5 * c.character;
    this.smoothL.setCutoff(300 * c.pitchRatio, this.sr); this.smoothR.setCutoff(300 * c.pitchRatio, this.sr);
    for (let i = 0; i < n; i++) { const wl = r.bipolar(), wr = r.bipolar();
      if (r.unit() < chance) { const s = r.unit(); this.dropL = s * s * pop; this.fL.set(r.range(1500, 6000) * br * c.pitchRatio, 2, this.sr); }
      if (r.unit() < chance) { const s = r.unit(); this.dropR = s * s * pop; this.fR.set(r.range(1500, 6000) * br * c.pitchRatio, 2, this.sr); }
      L[o + i] += this.smoothL.process(this.brownL.process(wl)) * .6 + this.fL.process(wl).band * this.dropL; R[o + i] += this.smoothR.process(this.brownR.process(wr)) * .6 + this.fR.process(wr).band * this.dropR;
      this.dropL *= this.crackleDecay; this.dropR *= this.crackleDecay; } }
  thunder(n, L, R, o, c) { const r = this.rnd; this.tCount -= n;
    if (this.tCount <= 0) { this.tPeak = r.range(.5, 1); this.tRising = true; const rate = .02 + .1 * c.density; this.tCount = Math.trunc(-Math.log(Math.max(r.unit(), .0001)) / Math.max(rate, .001) * this.sr); }
    const sec = n / this.sr;
    if (this.tRising) { this.tLevel += (this.tPeak - this.tLevel) * (1 - Math.exp(-sec / (.6 - .45 * c.character))); if (this.tLevel > this.tPeak * .95) this.tRising = false; } else this.tLevel *= Math.exp(-sec / 4);
    this.motion.advance(n, this.sr, .2, .1, r); const close = .6 + .8 * c.character, cut = (80 + 300 * c.tone) * close;
    this.fL.set(cut, .7, this.sr); this.fR.set(cut * 1.1, .7, this.sr); const g = (.08 + this.tLevel * (.5 + .5 * this.motion.value)) * 2.5 * close;
    for (let i = 0; i < n; i++) { const wl = r.bipolar(), wr = r.bipolar(); L[o + i] += this.fL.process(this.brownL.process(wl)).low * g; R[o + i] += this.fR.process(this.brownR.process(wr)).low * g; } }
}

export class DroneGenerator {
  constructor(style, sr) {
    const cfg = { pad: [Wavetable.warm, Wavetable.bright, 48, 6, .02, .07], deep: [Wavetable.sine, Wavetable.warm, 36, 3, .01, .04], shimmer: [Wavetable.sine, Wavetable.warm, 84, 4, .08, .3] }[style];
    [this.soft, this.bright, this.baseMidi, this.detune] = cfg; this.style = style; this.sr = sr; const r = new RandomSource();
    this.voices = Array.from({ length: 6 }, () => ({ phL: r.unit(), phR: r.unit(), bPh: r.unit(), bRate: r.range(cfg[4], cfg[5]), gain: 0, amp: 0, incL: 0, incR: 0 }));
    this.lpL = new OnePoleLowpass(); this.lpR = new OnePoleLowpass();
  }
  get currentStep() { return -1; } seek() {}
  offset(v, third) { return { pad: [0, 7, 12, 12 + third, 19, 24], deep: [0, 12, 7, 19, 24, 12 + third], shimmer: [0, 7, 12, third, 19, 12 + third] }[this.style][v]; }
  breath(ph, d) { const s = .5 + .5 * Math.sin(2 * Math.PI * ph); return this.style === "shimmer" ? 1 - d + d * s * s * s : 1 - d * .9 * (1 - s); }
  render(frames, L, R, c) {
    const active = 1 + Math.round(c.density * 5), bs = frames / this.sr, glide = 1 - Math.exp(-bs / .8), spread = Math.pow(2, this.detune / 1200);
    this.voices.forEach((v, i) => { const f = Music.frequency(this.baseMidi + c.root + this.offset(i, c.third)) * c.pitchRatio;
      v.incL = Math.min(f / spread / this.sr, .45); v.incR = Math.min(f * spread / this.sr, .45); v.gain += ((i < active ? 1 : 0) - v.gain) * glide;
      v.bPh += v.bRate * bs; if (v.bPh >= 1) v.bPh -= 1; v.amp = v.gain * this.breath(v.bPh, c.character); });
    const cut = { pad: 250 * Math.pow(30, c.tone), deep: 90 * Math.pow(20, c.tone), shimmer: 1500 * Math.pow(10, c.tone) }[this.style];
    const level = { pad: .3, deep: .4, shimmer: .18 }[this.style];
    this.lpL.setCutoff(cut * c.pitchRatio, this.sr); this.lpR.setCutoff(cut * c.pitchRatio, this.sr);
    const gain = level / Math.sqrt(active), mix = c.tone;
    for (let i = 0; i < frames; i++) { let l = 0, r = 0;
      for (const v of this.voices) { if (v.amp <= .0001) continue; let s = Wavetable.read(this.soft, v.phL); l += (s + (Wavetable.read(this.bright, v.phL) - s) * mix) * v.amp;
        s = Wavetable.read(this.soft, v.phR); r += (s + (Wavetable.read(this.bright, v.phR) - s) * mix) * v.amp;
        v.phL += v.incL; if (v.phL >= 1) v.phL -= 1; v.phR += v.incR; if (v.phR >= 1) v.phR -= 1; }
      L[i] += this.lpL.process(l) * gain; R[i] += this.lpR.process(r) * gain; }
  }
}

export class CreatureGenerator {
  constructor(species, sr) {
    this.species = species; this.sr = sr; this.rnd = new RandomSource(); const r = this.rnd;
    this.chirps = Array.from({ length: 6 }, () => ({ phase: 0, progress: 1, step: 0, f0: 0, f1: 0, amp: 0, gL: 0, gR: 0 }));
    this.phraseCountdown = Math.trunc(r.range(.3, 1.5) * sr); this.notesLeft = 0; this.noteCountdown = 0; this.phraseF = 3000; this.phrasePan = 0;
    this.crickets = [-.7, .1, .6].map(p => { const a = (p + 1) * Math.PI / 4; return { phase: 0, clock: r.unit(), f: r.range(4200, 5200), period: r.range(.8, 1.4), gL: Math.cos(a), gR: Math.sin(a) }; });
  }
  get currentStep() { return -1; } seek() {}
  render(frames, L, R, c) { this.species === "birds" ? this.birds(frames, L, R, c) : this.cricketsRender(frames, L, R, c); }
  birds(frames, L, R, c) { const h = .3 * c.tone, sine = Wavetable.sine;
    for (let i = 0; i < frames; i++) { this.schedule(c); let l = 0, r = 0;
      for (const ch of this.chirps) { if (ch.progress >= 1) continue; const t = ch.progress, f = ch.f0 + (ch.f1 - ch.f0) * t, ph = ch.phase, env = Math.sin(Math.PI * t), d = ph * 2;
        let s = Wavetable.read(sine, ph) + h * Wavetable.read(sine, d >= 1 ? d - 1 : d); s *= env * env * ch.amp; l += s * ch.gL; r += s * ch.gR;
        const nx = ph + Math.min(f / this.sr, .45); ch.phase = nx >= 1 ? nx - 1 : nx; ch.progress = t + ch.step; }
      L[i] += l; R[i] += r; } }
  schedule(c) { const r = this.rnd;
    if (this.notesLeft > 0) { if (--this.noteCountdown <= 0) { this.chirp(c); this.notesLeft--; this.noteCountdown = Math.trunc(r.range(.06, .14) * this.sr); } return; }
    if (--this.phraseCountdown > 0) return;
    this.notesLeft = 1 + r.int(2 + Math.trunc(c.character * 8)); this.noteCountdown = 0; this.phraseF = r.range(2500, 4500); this.phrasePan = r.range(-.8, .8);
    const rate = .1 + .6 * c.density; this.phraseCountdown = Math.trunc(-Math.log(Math.max(r.unit(), .0001)) / Math.max(rate, .001) * this.sr); }
  chirp(c) { const ch = this.chirps.find(x => x.progress >= 1); if (!ch) return; const r = this.rnd;
    const start = this.phraseF * r.range(.9, 1.1) * c.pitchRatio, sweep = r.range(500, 1500) * (r.unit() < .5 ? -1 : 1) * c.pitchRatio, a = (this.phrasePan + 1) * Math.PI / 4;
    Object.assign(ch, { phase: 0, progress: 0, step: 1 / (r.range(.04, .12) * this.sr), f0: start, f1: Math.max(200, start + sweep), amp: r.range(.08, .18), gL: Math.cos(a), gR: Math.sin(a) }); }
  cricketsRender(frames, L, R, c) { const active = 1 + Math.round(c.density * 2), speed = .6 + c.density, rate = 18 + 32 * c.character, len = 4 / rate, dt = 1 / this.sr;
    for (let k = 0; k < Math.min(active, 3); k++) { const cr = this.crickets[k], inc = Math.min(cr.f * c.pitchRatio / this.sr, .45), per = cr.period / speed;
      for (let i = 0; i < frames; i++) { let env = 0; if (cr.clock < len) { const p = Math.sin(Math.PI * ((cr.clock * rate) % 1)); env = p * p; }
        const s = Wavetable.read(Wavetable.sine, cr.phase) * env * .15; L[i] += s * cr.gL; R[i] += s * cr.gR;
        const nx = cr.phase + inc; cr.phase = nx >= 1 ? nx - 1 : nx; cr.clock += dt; if (cr.clock >= per) cr.clock -= per; } } }
}
