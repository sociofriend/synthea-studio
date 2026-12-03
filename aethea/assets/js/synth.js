/* Tiny Web Audio voices for the live screenshots. Pure functions of (context, destination, time), so they render offline too. */
window.AetheaSynth = (() => {
  "use strict";
  const noiseCache = new WeakMap();
  function noise(ctx) {
    if (!noiseCache.has(ctx)) {
      const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      noiseCache.set(ctx, b);
    }
    return noiseCache.get(ctx);
  }
  // Envelope: silent start, short attack, exponential fall, linear tail to true zero (no click at stop).
  function env(ctx, t, peak, atk, dur) {
    const g = ctx.createGain(), p = g.gain;
    p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + atk);
    p.exponentialRampToValueAtTime(Math.max(peak * 0.001, 1e-5), t + dur - 0.02); p.linearRampToValueAtTime(0, t + dur);
    return g;
  }
  function tone(ctx, out, t, hz, type, peak, atk, dur, partials) {
    const g = env(ctx, t, peak, atk, dur); g.connect(out);
    (partials || [[1, 1]]).forEach(([mul, amp]) => {
      const o = ctx.createOscillator(), a = ctx.createGain();
      o.type = type; o.frequency.value = hz * mul; a.gain.value = amp;
      o.connect(a).connect(g); o.start(t); o.stop(t + dur + 0.01);
    });
  }
  function hit(ctx, out, t, filterType, freq, q, peak, dur) {
    const s = ctx.createBufferSource(); s.buffer = noise(ctx);
    const f = ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q;
    const g = env(ctx, t, peak, 0.002, dur);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.01);
  }
  return {
    // Master: gentle level and a limiter so stacked notes never clip.
    bus(ctx, dest) {
      const master = ctx.createGain(); master.gain.value = 0.9;
      const lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -6; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.15;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 9000;
      master.connect(lp).connect(lim).connect(dest || ctx.destination);
      return master;
    },
    play(ctx, out, kind, t, hz) {
      const f = Array.isArray(hz) ? hz : [];
      if (kind === "piano") f.forEach(h => tone(ctx, out, t, h, "triangle", 0.22, 0.008, 1.9, [[1, 1], [2, 0.25], [3, 0.08]]));
      else if (kind === "voice") f.forEach(h => tone(ctx, out, t, h, "sine", 0.26, 0.006, 1.2, [[1, 1], [2.76, 0.12], [5.4, 0.04]]));
      else if (kind === "tongue") f.forEach(h => tone(ctx, out, t, h, "sine", 0.24, 0.008, 2.5, [[1, 1], [2, 0.18], [3, 0.05]]));
      else if (kind === "pad") f.forEach(h => tone(ctx, out, t, h, "sine", 0.095, 0.32, 2.8, [[1, 1], [2, 0.18]]));
      else if (kind === "pluck") f.forEach(h => {
        // Nylon-ish pluck: bright sawtooth through a lowpass that closes as the string rings out.
        const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = env(ctx, t, 0.24, 0.003, 1.8);
        o.type = "sawtooth"; o.frequency.value = h; lp.type = "lowpass"; lp.Q.value = 0.7;
        lp.frequency.setValueAtTime(Math.min(5000, h * 14), t); lp.frequency.exponentialRampToValueAtTime(Math.max(200, h * 2), t + 0.8);
        o.connect(lp).connect(g).connect(out); o.start(t); o.stop(t + 1.81);
      });
      else if (kind === "dum") {
        const o = ctx.createOscillator(), g = env(ctx, t, 0.36, 0.004, 0.6);
        o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.18);
        o.connect(g).connect(out); o.start(t); o.stop(t + 0.62);
        hit(ctx, out, t, "lowpass", 600, 0.7, 0.14, 0.08);
      } else if (kind === "tak") {
        tone(ctx, out, t, 410, "sine", 0.24, 0.002, 0.16, [[1, 1], [1.58, 0.4]]);
        hit(ctx, out, t, "bandpass", 2600, 1.2, 0.26, 0.07);
      }
      else if (kind === "kick") {
        const o = ctx.createOscillator(), g = env(ctx, t, 0.28, 0.004, 0.34);
        o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.13);
        o.connect(g).connect(out); o.start(t); o.stop(t + 0.36);
      } else if (kind === "clap") hit(ctx, out, t, "bandpass", 1300, 0.9, 0.16, 0.15);
      else if (kind === "hat") hit(ctx, out, t, "highpass", 6500, 0.7, 0.07, 0.045);
      else if (kind === "chime") f.forEach(h => tone(ctx, out, t, h, "sine", 0.2, 0.014, 2.4, [[1, 1], [2, 0.22], [3, 0.06]]));
      else if (kind === "rain") hit(ctx, out, t, "bandpass", 2400 + Math.random() * 1400, 1.2, 0.11, 0.11);
      else if (kind === "ocean") {
        const s = ctx.createBufferSource(); s.buffer = noise(ctx); s.loop = true;
        const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 0.6;
        f.frequency.setValueAtTime(220, t);
        f.frequency.linearRampToValueAtTime(520, t + 2.2);
        f.frequency.linearRampToValueAtTime(180, t + 4.4);
        const g = env(ctx, t, 0.15, 1.2, 4.4);
        s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + 4.45);
      }
    },
  };
})();
