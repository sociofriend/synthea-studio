/* Saves a melody as an MP4: the sound rendered faster than real time (as the app's AudioExporter, with its fades),
   brought to -16 LUFS / -1.5 dBTP (room for the codec), and the Listen picture drawn frame by frame, encoded with WebCodecs. */
import { graph } from "./audio/player.js";
import { normalize } from "./audio/loudness.js";
import { Follower } from "./follow.js";
import { draw } from "./visualizer.js";
import { Muxer, ArrayBufferTarget } from "../vendor/mp4-muxer/mp4-muxer.min.js";

const SR = 48000, FPS = 30, W = 1920, H = 1080, AUDIO_PART = .25;
const AUDIO = [["mp4a.40.2", "aac"], ["opus", "opus"]], VIDEO = ["avc1.640028", "avc1.4d0028", "avc1.42e028"];

export const canExport = () => typeof VideoEncoder === "function" && typeof AudioEncoder === "function" && typeof OfflineAudioContext === "function";

async function pick(list, Encoder, config) {
  for (const item of list) { const c = config(item); if ((await Encoder.isConfigSupported(c).catch(() => ({}))).supported) return [c, item]; }
  throw new Error("No MP4 codec in this browser");
}
const check = signal => { if (signal?.aborted) throw new DOMException("Export cancelled", "AbortError"); };
const breathe = () => new Promise(r => setTimeout(r));

/** Renders `seconds` of `melody` to an MP4 Blob. `progress` gets 0…1; `signal` cancels. */
export async function exportMp4(melody, { seconds = 60, group = "standard", title = "", progress = () => {}, signal } = {}) {
  // Sound: the live graph on an offline context, faded in (3 s) and out (6 s) as the app's export.
  const ctx = new OfflineAudioContext(2, Math.round(seconds * SR), SR), fade = ctx.createGain(), fin = Math.min(3, seconds / 4), fout = Math.min(6, seconds / 4);
  fade.connect(ctx.destination);
  fade.gain.setValueAtTime(0, 0); fade.gain.linearRampToValueAtTime(1, fin); fade.gain.setValueAtTime(1, seconds - fout); fade.gain.linearRampToValueAtTime(0, seconds);
  const { node } = await graph(ctx, melody, fade), reports = [];
  node.port.onmessage = e => reports.push(e.data);
  for (let s = 5; s < seconds; s += 5) ctx.suspend(s).then(() => { progress(AUDIO_PART * s / seconds); ctx.resume(); });
  const buffer = await ctx.startRendering(); await breathe(); check(signal);
  const channels = [buffer.getChannelData(0), buffer.getChannelData(1)], level = normalize(channels, -16, -1.5, SR);
  progress(AUDIO_PART);

  const [aConfig, [, aCodec]] = await pick(AUDIO, AudioEncoder, ([codec]) => ({ codec, sampleRate: SR, numberOfChannels: 2, bitrate: 192_000 }));
  const [vConfig] = await pick(VIDEO, VideoEncoder, codec => ({ codec, width: W, height: H, bitrate: 6_000_000, framerate: FPS, avc: { format: "avc" } }));
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({ target, fastStart: "in-memory", firstTimestampBehavior: "offset",
    video: { codec: "avc", width: W, height: H, frameRate: FPS }, audio: { codec: aCodec, numberOfChannels: 2, sampleRate: SR } });
  let failed = null; const fail = e => { failed ??= e; };
  const aEnc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: fail }); aEnc.configure(aConfig);
  const vEnc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: fail }); vEnc.configure(vConfig);
  try {
    const n = buffer.length, block = SR / 10;
    for (let s = 0; s < n; s += block) { const k = Math.min(block, n - s), data = new Float32Array(k * 2);
      data.set(channels[0].subarray(s, s + k)); data.set(channels[1].subarray(s, s + k), k);
      const a = new AudioData({ format: "f32-planar", sampleRate: SR, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round(s / SR * 1e6), data });
      aEnc.encode(a); a.close(); }

    // Picture: the Listen visualizer following the engine's own reports, faded with the sound, the melody's name below.
    const canvas = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(W, H) : Object.assign(document.createElement("canvas"), { width: W, height: H });
    const g = canvas.getContext("2d"), follow = new Follower(), frames = Math.round(seconds * FPS), idle = { levels: [], steps: [] };
    let r = 0;
    for (let i = 0; i < frames; i++) {
      if (failed) throw failed; check(signal);
      const t = i / FPS; while (r + 1 < reports.length && reports[r + 1].clock <= t * SR) r++;
      const rep = reports[r]?.clock <= t * SR ? reports[r] : idle, f = follow.frame(melody, rep, t, true, true);
      g.fillStyle = "#090B10"; g.fillRect(0, 0, W, H);
      draw(g, { ...f, w: W, h: H, group, mood: melody.mood });
      if (title) { g.font = "500 30px Manrope, system-ui, sans-serif"; g.fillStyle = "rgba(201,206,214,.72)"; g.textBaseline = "alphabetic";
        g.textAlign = "left"; g.fillText(title, 64, H - 60); g.textAlign = "right"; g.fillText("Aethéa", W - 64, H - 60); }
      const vis = Math.min(1, t / fin, (seconds - t) / fout); if (vis < 1) { g.fillStyle = `rgba(0,0,0,${(1 - Math.max(vis, 0)).toFixed(3)})`; g.fillRect(0, 0, W, H); }
      const frame = new VideoFrame(canvas, { timestamp: Math.round(t * 1e6), duration: Math.round(1e6 / FPS) });
      vEnc.encode(frame, { keyFrame: i % (FPS * 2) === 0 }); frame.close();
      while (vEnc.encodeQueueSize > 4) await breathe();
      if (i % 15 === 0) { progress(AUDIO_PART + (1 - AUDIO_PART) * i / frames); await breathe(); }
    }
    await vEnc.flush(); await aEnc.flush(); if (failed) throw failed;
    muxer.finalize(); progress(1);
    return { blob: new Blob([target.buffer], { type: "video/mp4" }), level };
  } finally { if (vEnc.state !== "closed") vEnc.close(); if (aEnc.state !== "closed") aEnc.close(); }
}
