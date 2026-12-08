/* The app's SoundscapeEngine render path in an AudioWorklet: one LayerVoice per layer (gain, pan, width and clip gate
   smoothing as in LayerVoice.swift), a shared sample clock, and two stereo outputs: dry and the reverb send (Depth). */
import { Music, SCALES, LADDERS, MOODS, STEPS } from "./dsp.js";
import { NoiseGenerator, DroneGenerator, CreatureGenerator } from "./textures.js";
import { StrikeGenerator, InstrumentGenerator, StrikePool, PluckPool, SustainPool } from "./instruments.js";
import { DrumGenerator } from "./drums.js";

const KIND = {
  whiteNoise: sr => new NoiseGenerator("white", sr), pinkNoise: sr => new NoiseGenerator("pink", sr), brownNoise: sr => new NoiseGenerator("brown", sr),
  ocean: sr => new NoiseGenerator("ocean", sr), wind: sr => new NoiseGenerator("wind", sr), rain: sr => new NoiseGenerator("rain", sr),
  stream: sr => new NoiseGenerator("stream", sr), fireplace: sr => new NoiseGenerator("fire", sr), thunder: sr => new NoiseGenerator("thunder", sr),
  birds: sr => new CreatureGenerator("birds", sr), crickets: sr => new CreatureGenerator("crickets", sr),
  warmPad: sr => new DroneGenerator("pad", sr), deepDrone: sr => new DroneGenerator("deep", sr), shimmer: sr => new DroneGenerator("shimmer", sr),
  windChimes: sr => new StrikeGenerator({ type: "chimes" }, sr), singingBowl: sr => new StrikeGenerator({ type: "bowl" }, sr),
  kalimba: sr => new StrikeGenerator({ type: "wander", instrument: "kalimba", base: 60, harmony: 0 }, sr),
  musicBox: sr => new StrikeGenerator({ type: "wander", instrument: "musicBox", base: 72, harmony: .15 }, sr),
  softPiano: sr => new StrikeGenerator({ type: "wander", instrument: "softKey", base: 55, harmony: .35 }, sr),
  notes: sr => new InstrumentGenerator(null, sr), piano: sr => new InstrumentGenerator("piano", sr), guitar: sr => new InstrumentGenerator("guitar", sr),
  violin: sr => new InstrumentGenerator("violin", sr), cello: sr => new InstrumentGenerator("cello", sr), saxophone: sr => new InstrumentGenerator("saxophone", sr),
  beats: sr => new DrumGenerator(sr),
};
const GRID = new Set(["notes", "piano", "guitar", "violin", "cello", "saxophone", "beats"]);
// Sound controls each kind offers (SoundKind.soundControls): others stay neutral.
const NO_HEIGHT = new Set(["beats"]);

function clipActive(c, pos, blocks) { const [start, length, every] = c; if (blocks <= 0 || length <= 0) return false; const off = pos - start % blocks;
  if (every > 0) return off >= 0 && off % every < length; return ((off % blocks) + blocks) % blocks < length; }

class LayerVoice {
  constructor(L, sr) { this.L = L; this.sr = sr; this.gen = KIND[L.kind](sr); this.k = 1 - Math.exp(-1 / (.06 * sr)); this.gk = 1 - Math.exp(-1 / (.35 * sr));
    this.gate = -1; this.gain = 0; this.pan = 0; this.width = 1; this.peak = 0; this.step = -1; this.seen = -1; this.cells = new Set(L.cells.map(Number)); }
  isActive(pos, blocks) { const cl = this.L.clips; return !cl || !cl.length || cl.some(c => clipActive(c, pos, blocks)); }
  render(n, L, R, g, clock) {
    const lay = this.L, mi = Math.max(0, MOODS.indexOf(g.mood)), iv = SCALES[mi], cells = this.cells;
    const c = { sampleRate: this.sr, pitchRatio: Math.pow(2, (NO_HEIGHT.has(lay.kind) ? 0 : lay.pitch) / 12), density: lay.density, tone: lay.tone, character: lay.character,
      root: g.root, intervals: iv, tempo: g.tempo, instrument: lay.instrument || "bell", ladder: LADDERS[mi], kit: lay.kit || "classic", realNotes: false, twelveKeys: false,
      third: iv.includes(4) ? 4 : 3, isOn: (r, s) => cells.has(r * STEPS + s), parts: (r, s) => cells.has(r * STEPS + s) ? 1 : 0 };
    const blocks = Math.max(g.blocks, 1), spb = this.sr * 240 / Math.max(g.tempo, 1), pos = (clock % (spb * blocks)) / spb;
    if (this.seen !== g.seeks) { this.seen = g.seeks; this.gen.seek(pos); }
    L.fill(0); R.fill(0); this.gen.render(n, L, R, c);
    const active = this.isActive(pos, blocks), tGate = active ? 1 : 0, tGain = lay.volume * g.fade;
    if (this.gate < 0) { this.gate = tGate; if (GRID.has(lay.kind)) this.gain = tGain; }
    let gn = this.gain, p = this.pan, w = this.width, gt = this.gate, loud = 0; const k = this.k, gk = this.gk, tp = lay.pan, tw = lay.width;
    for (let i = 0; i < n; i++) { gn += (tGain - gn) * k; p += (tp - p) * k; w += (tw - w) * k; gt += (tGate - gt) * gk;
      const mid = (L[i] + R[i]) * .5, side = (L[i] - R[i]) * .5 * w, lv = gn * gt, l = (mid + side) * lv * Math.min(1, 1 - p), r = (mid - side) * lv * Math.min(1, 1 + p);
      L[i] = l; R[i] = r; loud = Math.max(loud, Math.abs(l), Math.abs(r)); }
    this.gain = gn; this.pan = p; this.width = w; this.gate = gt;
    this.peak = Math.max(loud, this.peak * .8); this.step = active ? this.gen.currentStep : -1;
  }
}

class Engine extends AudioWorkletProcessor {
  constructor(options) { super(); this.voices = []; this.g = { mood: "bright", root: 0, tempo: 72, blocks: 16, fade: 0, seeks: 0 }; this.fadeTarget = 0; this.clock = 0; this.L = new Float32Array(128); this.R = new Float32Array(128); this.report = 0;
    this.live = { piano: new StrikePool(sampleRate), pluck: new PluckPool(sampleRate), held: new SustainPool(sampleRate), drums: new DrumGenerator(sampleRate) };
    this.port.onmessage = e => this.on(e.data);
    // An export starts playing at once, at full level (SoundscapeEngine's offline render sets fade to 1).
    const c = options?.processorOptions?.composition; if (c) { this.on({ type: "play", composition: c }); this.g.fade = 1; } }
  on(m) {
    if (m.type === "play") { const c = m.composition; Object.assign(this.g, { mood: c.mood, root: c.root, tempo: c.tempo, blocks: c.blocks }); this.clock = 0; this.g.seeks++;
      this.voices = c.layers.map(L => new LayerVoice(L, sampleRate)); this.fadeTarget = 1; }
    else if (m.type === "update") { const c = m.composition; Object.assign(this.g, { mood: c.mood, root: c.root, tempo: c.tempo, blocks: c.blocks }); c.layers.forEach((L, i) => { if (this.voices[i]) { this.voices[i].L = L; this.voices[i].cells = new Set(L.cells.map(Number)); } }); }
    else if (m.type === "stop") this.fadeTarget = 0;
    else if (m.type === "strike") this.live.piano.strike(Music.frequency(m.midi), m.velocity ?? .8, m.pan ?? 0, m.instrument || "piano", m.tone ?? .5, m.sustain ?? 1.2);
    else if (m.type === "hold") this.live.held.start(Music.frequency(m.midi), m.velocity ?? .8, m.pan ?? 0, m.instrument, m.tone ?? .5, Math.trunc(sampleRate * (m.seconds ?? 1.5)));
    else if (m.type === "pluck") this.live.pluck.pluck(Music.frequency(m.midi), m.velocity ?? .8, m.pan ?? 0, m.tone ?? .5, m.ring ?? .5);
    else if (m.type === "drum") { const iv = SCALES[Math.max(0, MOODS.indexOf(m.mood || "calm"))]; this.live.drums.hit(m.row, m.velocity ?? 1, { kit: m.kit || "classic", tone: m.tone ?? .5, pitchRatio: 1, root: m.root || 0, third: iv.includes(4) ? 4 : 3, character: 0 }); }
  }
  process(_, outputs) {
    const [dry, wet] = outputs, n = dry[0].length, dL = dry[0], dR = dry[1], wL = wet[0], wR = wet[1], L = this.L, R = this.R;
    // A gentle fade, as the app's player fades in on play and out on stop.
    this.g.fade += (this.fadeTarget - this.g.fade) * (1 - Math.exp(-n / (sampleRate * .6)));
    for (const v of this.voices) { v.render(n, L, R, this.g, this.clock); const d = Math.min(Math.max(v.L.depth, 0), 1);
      for (let i = 0; i < n; i++) { dL[i] += L[i] * (1 - d); dR[i] += R[i] * (1 - d); wL[i] += L[i] * d; wR[i] += R[i] * d; } }
    L.fill(0); R.fill(0); this.live.piano.render(n, L, R); this.live.pluck.render(n, L, R); this.live.held.render(n, L, R); this.live.drums.renderVoices(n, L, R, 0);
    for (let i = 0; i < n; i++) { dL[i] += L[i] * .65; dR[i] += R[i] * .65; wL[i] += L[i] * .35; wR[i] += R[i] * .35; }
    this.clock += n;
    if ((this.report += n) >= sampleRate / 30) { this.report = 0; const spb = sampleRate * 240 / Math.max(this.g.tempo, 1);
      this.port.postMessage({ levels: this.voices.map(v => v.peak), steps: this.voices.map(v => v.step), playhead: (this.clock % (spb * Math.max(this.g.blocks, 1))) / spb, fade: this.g.fade, clock: this.clock }); }
    return true;
  }
}
registerProcessor("aethea-engine", Engine);
