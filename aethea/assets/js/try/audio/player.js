/* The web side of the app's SoundscapeEngine graph: worklet layers → dry bus + one large-hall reverb send → peak limiter.
   Built on first tap (browsers allow sound only after a gesture). Exposes live levels and steps for the visualizer. */
const HEADROOM = n => Math.min(1, 2 / Math.sqrt(Math.max(n, 1)));

/** A large-hall impulse (the app uses AVAudioUnitReverb's Large Hall 2): diffuse stereo noise, 3.2 s decay, darker as it fades. */
function hall(ctx, seconds = 3.2) {
  const sr = ctx.sampleRate, n = Math.floor(sr * seconds), buf = ctx.createBuffer(2, n, sr), pre = Math.floor(sr * .02);
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); let lp = 0;
    for (let i = pre; i < n; i++) { const t = (i - pre) / sr, a = Math.exp(-6.9 * t / seconds), cut = .55 * Math.exp(-t * .9) + .05; lp += (Math.random() * 2 - 1 - lp) * cut; d[i] = lp * a; } }
  return buf;
}

/** The engine graph on any context, the live one or an export's offline one: worklet → bus (+ hall send) → limiter → out.
    `composition` starts it playing at once, at full level (the app's offline render). */
export async function graph(ctx, composition = null, out = ctx.destination) {
  await ctx.audioWorklet.addModule(new URL("./engine-worklet.js", import.meta.url));
  const node = new AudioWorkletNode(ctx, "aethea-engine", { numberOfInputs: 0, numberOfOutputs: 2, outputChannelCount: [2, 2], processorOptions: { composition } });
  const bus = ctx.createGain(), reverb = ctx.createConvolver(), limiter = ctx.createDynamicsCompressor(); reverb.buffer = hall(ctx);
  limiter.threshold.value = -1.5; limiter.knee.value = 0; limiter.ratio.value = 20; limiter.attack.value = .002; limiter.release.value = .06;
  node.connect(bus, 0); node.connect(reverb, 1); reverb.connect(bus); bus.connect(limiter).connect(out);
  if (composition) bus.gain.value = gainFor(composition);
  return { node, bus };
}
/** The bus level the app gives a melody: its master volume, with headroom for its layers. */
export const gainFor = melody => melody.masterVolume * HEADROOM(melody.layers.length);

export class Player {
  constructor() { this.ctx = null; this.frame = { levels: [], steps: [], playhead: 0, fade: 0 }; this.melody = null; this.listeners = new Set(); }
  async ready() {
    if (this.ctx) { if (this.ctx.state !== "running") await this.ctx.resume(); return; }
    const ctx = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" });
    Object.assign(this, await graph(ctx));
    this.node.port.onmessage = e => { this.frame = e.data; };
  }
  async play(melody) { await this.ready(); this.melody = melody; this.bus.gain.value = gainFor(melody);
    this.node.port.postMessage({ type: "play", composition: melody }); this.emit(); }
  stop() { this.node?.port.postMessage({ type: "stop" }); this.melody = null; this.emit(); }
  /** Live notes for keyboards and drums: { type: "strike" | "pluck" | "drum", midi | row, ... }. */
  async send(msg) { await this.ready(); if (!this.melody) this.bus.gain.value = .8; this.node.port.postMessage(msg); }
  get playing() { return !!this.melody; }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { this.listeners.forEach(f => f(this.melody)); }
}
export const player = new Player();
