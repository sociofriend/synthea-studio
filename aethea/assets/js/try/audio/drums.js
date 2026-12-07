/* Pulse beats, tongue drum and dhol: DrumGenerator (+Voices, +Dhol) ported 1:1. Rows are Drum raw values. */
import { RandomSource, Declicker, SVF, Wavetable, Music, STEPS, ROWS } from "./dsp.js";
export const DRUMS = ["kick", "lowTom", "snare", "clap", "highTom", "shaker", "hiHat", "openHat", "rim", "cowbell", "crash"];
export const KITS = ["classic", "electronic", "handDrums", "lofi", "crystal", "bigRoom", "toyBox", "wood", "metal", "thunder", "jazzBrushes", "trap", "latin", "gamelan", "glitch", "kitchen", "tongueDrum", "dhol"];
export const GRID_ORDER = [0, 1, 2, 8, 3, 4, 9, 5, 6, 7, 10];
export const TONGUE_BY_ROW = DRUMS.map((_, d) => GRID_ORDER.indexOf(d));
export const ks = (tune, sweep, glide, length, tone, cutoff, noise, noiseLength, clapBursts, ring = 0, ringRatio = 1) => ({ tune, sweep, glide, length, tone, cutoff, noise, noiseLength, clapBursts, ring, ringRatio });
export const PLAIN = ks(1, 1, 1, 1, 1, 1, 1, 1, 3);
export const KIT_SHAPE = { classic: PLAIN, electronic: ks(.85, 1.4, 1.6, 1.7, 1.1, 1.25, .85, .7, 3), handDrums: ks(2, .25, .6, .55, 1, .75, .55, .6, 1), lofi: ks(.9, .8, 1, .7, .85, .4, .8, .8, 2),
  crystal: ks(4, .04, 1, 2.4, .6, 1.5, .25, 1.2, 1), bigRoom: ks(.75, 1.6, 1.3, 2.2, 1.1, 1.1, 1, 1.8, 4), toyBox: ks(2.8, .3, .5, .35, .85, 1.6, .45, .4, 1, .3, 2),
  wood: ks(3.2, .05, 1, .18, 1, .9, .3, .3, 1, .5, 2.76), metal: ks(2.4, .02, 1, 1.3, .55, 1.3, .4, 1, 2, .8, 1.48), thunder: ks(.55, 1.2, 2, 2.6, 1.2, .5, .6, 1.5, 3),
  jazzBrushes: ks(1, .5, 1, .8, .55, .6, 1.1, 2.2, 1), trap: ks(.7, 1.8, 2.5, 3, 1.2, 1.4, .8, .5, 4), latin: ks(1.7, .15, .6, .6, 1, 1.1, .6, .6, 1, .15, 1.5),
  gamelan: ks(3, 0, 1, 3, .55, 1, .15, 1, 1, .7, 2.4), glitch: ks(1.3, 3, .2, .25, 1, 2, 1, .3, 6), kitchen: ks(2.2, .1, 1, .5, .7, 1.2, .7, .5, 2, .6, 2.92) };
export const dDecay = (s, sr) => Math.pow(.001, 1 / (Math.max(s, .001) * sr));

export class DrumVoice {
  constructor() { this.filter = new SVF(); Object.assign(this, { toneLevel: 0, toneDecay: 0, phase: 0, freq: 0, endFreq: 0, sweep: 0, ringLevel: 0, ringPhase: 0, ringRatio: 1, ringDecay: 0,
    noiseLevel: 0, noiseDecay: 0, highPass: false, burstsLeft: 0, burstCountdown: 0, burstLevel: 0, burstGap: 0, burstFade: 0, burstTail: 0, burstToneLevel: 0, burstFreq: 0, gL: 0, gR: 0, lastL: 0, lastR: 0 }); }
  reset() { Object.assign(this, { lastL: 0, lastR: 0, phase: 0, toneLevel: 0, ringLevel: 0, ringPhase: 0, noiseLevel: 0, burstsLeft: 0, burstToneLevel: 0, highPass: false }); this.filter = new SVF(); }
  tone(start, end, glide, length, level, sh) { const k = sh.kit, t = sh.tuning * k.tune; this.freq = (end + (start - end) * k.sweep) * t; this.endFreq = end * t;
    this.sweep = 1 - Math.exp(-1 / (glide * k.glide * sh.sr)); this.toneLevel = level * k.tone * sh.vel; this.ringLevel = this.toneLevel * k.ring; this.ringRatio = k.ringRatio; this.toneDecay = dDecay(length * k.length, sh.sr); this.ringDecay = this.toneDecay; }
  tongue(hz, bright, sh) { Object.assign(this, { freq: hz, endFreq: hz, sweep: 0, toneLevel: .55 * sh.vel, toneDecay: dDecay(3.2, sh.sr) }); this.ringLevel = this.toneLevel * (.12 + .3 * bright);
    this.ringRatio = 2; this.ringDecay = dDecay(1.1, sh.sr); this.filter.set(Math.min(hz * 3, 2400), 1.2, sh.sr); this.highPass = false; this.noiseLevel = .18 * sh.vel; this.noiseDecay = dDecay(.03, sh.sr); }
  noise(cut, q, hp, length, level, sh) { const k = sh.kit; this.filter.set(cut * sh.tuning * k.cutoff, q, sh.sr); this.highPass = hp; this.noiseLevel = level * k.noise * sh.vel; this.noiseDecay = dDecay(length * k.noiseLength, sh.sr); }
  bursts(n, gap, fade, tail, toneLevel, sh) { this.burstsLeft = n; this.burstGap = Math.max(1, Math.trunc(gap * sh.sr)); this.burstCountdown = this.burstGap; this.burstFade = dDecay(fade, sh.sr); this.burstTail = dDecay(tail, sh.sr); this.burstToneLevel = (toneLevel || 0) * sh.vel; this.burstFreq = this.freq; }
}

export class DrumGenerator {
  constructor(sr) { this.sr = sr; this.voices = DRUMS.map(() => new DrumVoice()); this.dc = new Declicker(sr); this.rnd = new RandomSource(); this.until = 0; this.currentStep = -1; this.part = 7; this.stepSamples = 0; }
  render(frames, L, R, c) { for (let o = 0; o < frames;) { if (this.until <= 0) this.advance(c); const n = Math.min(frames - o, Math.max(this.until, 1)); this.renderVoices(n, L, R, o); this.until -= n; o += n; } this.dc.render(frames, L, R); }
  seek(block) { this.currentStep = Math.trunc(Math.max(block, 0) * 16) % STEPS - 1; this.part = 7; this.until = 0; }
  stepLength(c) { const six = this.sr * 15 / Math.max(c.tempo, 20), sw = Math.min(Math.max(c.character, 0), 1) * .33; return Math.max(1, Math.trunc(six * (this.currentStep % 2 === 0 ? 1 + sw : 1 - sw))); }
  advance(c) { if (++this.part >= 8) { this.part = 0; this.currentStep = (this.currentStep + 1) % STEPS; this.stepSamples = this.stepLength(c); }
    const ss = this.stepSamples; this.until += Math.max(1, Math.trunc(ss * (this.part + 1) / 8) - Math.trunc(ss * this.part / 8)); const bit = 1 << this.part;
    for (let row = 0; row < 11; row++) { if (!(c.parts(row, this.currentStep) & bit)) continue; if (!(this.rnd.unit() < c.density + .001)) continue;
      this.trigger(row, (this.part > 0 ? .7 : this.currentStep % 4 === 0 ? 1 : .8) * this.rnd.range(.85, 1), c); } }
  /** One hit now, for a tapped pad or key. */
  hit(row, vel, c) { this.trigger(row, vel, c); }
  pan(v, p) { const a = (Math.min(Math.max(p, -1), 1) + 1) * Math.PI / 4; v.gL = Math.cos(a) * .6; v.gR = Math.sin(a) * .6; }
  trigger(row, vel, c) {
    const v = this.voices[row]; this.dc.absorb(v.lastL, v.lastR); v.reset(); const b = c.tone, sr = this.sr;
    if (c.kit === "tongueDrum") { const tg = TONGUE_BY_ROW[row], scale = c.third === 3 ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9], midi = Music.midi(48 + c.root, tg, scale), oct = Math.pow(2, Math.round(Math.log2(Math.max(c.pitchRatio, .0001))));
      v.tongue(Music.frequency(midi) * oct, b, { sr, tuning: oct, vel, kit: PLAIN }); this.pan(v, tg % 2 === 0 ? -.2 : .2); return; }
    let pan = 0;
    if (c.kit === "dhol") { const sh = { sr, tuning: c.pitchRatio, vel, kit: PLAIN }, skin = 1.59, d = s => dDecay(s, sr);
      switch (DRUMS[row]) {
        case "kick": v.tone(120, 86, .045, .6, .85, sh); v.ringLevel = v.toneLevel * .3; v.ringRatio = skin; v.ringDecay = d(.25); v.noise(700 + 600 * b, .9, false, .014, .4, sh); break;
        case "lowTom": v.tone(82, 128, .14, .7, .85, sh); v.ringLevel = v.toneLevel * .2; v.ringRatio = skin; v.ringDecay = d(.3); v.noise(600 + 500 * b, .9, false, .012, .3, sh); pan = -.1; break;
        case "snare": v.tone(150, 118, .02, .1, .85, sh); v.noise(380 + 300 * b, 1, false, .035, .5, sh); pan = .05; break;
        case "clap": v.tone(270, 235, .01, .07, .4, sh); v.noise(1300 + 800 * b, 1.2, false, .06, .95, sh); pan = -.15; break;
        case "highTom": v.tone(410, 375, .01, .14, .55, sh); v.ringLevel = v.toneLevel * .45; v.ringRatio = 2.14; v.ringDecay = d(.07); v.noise(2300 + 1200 * b, 1.5, false, .02, .45, sh); pan = .25; break;
        case "shaker": v.tone(350, 325, .01, .1, .38, sh); v.ringLevel = v.toneLevel * .35; v.ringRatio = 2.14; v.ringDecay = d(.05); v.noise(2000 + 1000 * b, 1.5, false, .015, .3, sh); pan = -.25; break;
        case "hiHat": v.tone(900, 880, .005, .03, .22, sh); v.noise(4200 + 2000 * b, .9, true, .02, .35, sh); pan = .3; break;
        case "openHat": v.tone(395, 370, .008, .06, .42, sh); v.noise(2100 + 1000 * b, 1.5, false, .015, .25, sh); v.bursts(3, .034, .015, .03, .5, sh); v.burstLevel = .3 * vel; pan = .15; break;
        case "rim": v.tone(720, 660, .005, .05, .5, sh); v.ringLevel = v.toneLevel * .5; v.ringRatio = 2.76; v.ringDecay = d(.035); v.noise(1700 + 900 * b, 2.5, false, .02, .4, sh); pan = -.2; break;
        case "cowbell": v.tone(410, 375, .01, .12, .3, sh); v.ringLevel = v.toneLevel * .45; v.ringRatio = 2.14; v.ringDecay = d(.07); v.noise(2300 + 1200 * b, 1.5, false, .015, .25, sh); v.bursts(1, .028, .02, .02, .55, sh); v.burstLevel = .45 * vel; pan = .2; break;
        case "crash": v.tone(125, 100, .02, .16, .55, sh); v.noise(500 + 400 * b, 1, false, .02, .25, sh); v.bursts(11, .045, .02, .25, .5, sh); v.burstLevel = .22 * vel; break;
      }
      this.pan(v, pan); return; }
    const kit = KIT_SHAPE[c.kit] || PLAIN, sh = { sr, tuning: c.pitchRatio, vel, kit };
    switch (DRUMS[row]) {
      case "kick": v.tone(160, 48, .035, .5, 1, sh); v.noise(3000 + 3000 * b, .7, true, .006, .25, sh); break;
      case "lowTom": v.tone(150, 95, .08, .45, .8, sh); pan = -.3; break;
      case "highTom": v.tone(230, 165, .07, .35, .7, sh); pan = .3; break;
      case "snare": v.tone(200, 175, .02, .12, .45, sh); v.noise(1800 + 2500 * b, .8, false, .2, .9, sh); pan = .05; break;
      case "clap": sh.tuning = 1; v.noise(1100 + 900 * b, 1.4, false, .012, 1, sh); v.bursts(kit.clapBursts, .011, .012, .2, 0, sh); v.burstLevel = vel; pan = -.1; break;
      case "shaker": v.noise(4500 + 3000 * b, .9, true, .07, .35, sh); pan = .4; break;
      case "hiHat": v.noise(7000 + 3000 * b, .7, true, .05, .4, sh); pan = .25; this.voices[7].noiseDecay = dDecay(.03, sr); break;
      case "openHat": v.noise(6500 + 3000 * b, .7, true, .4, .35, sh); pan = .3; break;
      case "rim": v.tone(520, 480, .005, .04, .55, sh); v.noise(2200 + 1500 * b, 2.2, false, .025, .5, sh); pan = -.2; break;
      case "cowbell": v.tone(560, 560, .01, .35, .4, sh); v.ringLevel = Math.max(v.ringLevel, v.toneLevel * .9); v.ringRatio = 1.48; v.noise(3000 + 2000 * b, 1.5, false, .02, .2, sh); pan = .15; break;
      case "crash": v.noise(4500 + 3500 * b, .5, true, 1.6, .35, sh); pan = -.35; break;
    }
    this.pan(v, pan);
  }
  renderVoices(frames, L, R, o) { const sine = Wavetable.sine, rate = 1 / this.sr, S = .0001, r = this.rnd;
    for (const v of this.voices) { if (!(v.toneLevel > S || v.ringLevel > S || v.noiseLevel > S || v.burstsLeft > 0)) continue; let oL = 0, oR = 0;
      for (let i = 0; i < frames; i++) { let s = 0;
        if (v.toneLevel > S) { s += Wavetable.read(sine, v.phase) * v.toneLevel; v.phase += v.freq * rate; if (v.phase >= 1) v.phase -= 1; v.freq += (v.endFreq - v.freq) * v.sweep; v.toneLevel *= v.toneDecay; }
        if (v.ringLevel > S) { s += Wavetable.read(sine, v.ringPhase) * v.ringLevel; v.ringPhase += v.freq * v.ringRatio * rate; v.ringPhase -= Math.floor(v.ringPhase); v.ringLevel *= v.ringDecay; }
        if (v.burstsLeft > 0 && --v.burstCountdown <= 0) { v.burstsLeft--; v.noiseLevel = v.burstLevel; v.noiseDecay = v.burstsLeft === 0 ? v.burstTail : v.burstFade;
          if (v.burstToneLevel > 0) { v.toneLevel = v.burstToneLevel; v.freq = v.burstFreq; v.phase = 0; } v.burstCountdown = v.burstGap; }
        if (v.noiseLevel > S) { const f = v.filter.process(r.bipolar()); s += (v.highPass ? f.high : f.band) * v.noiseLevel; v.noiseLevel *= v.noiseDecay; }
        oL = s * v.gL; oR = s * v.gR; L[o + i] += oL; R[o + i] += oR; }
      v.lastL = oL; v.lastR = oR; } }
}
