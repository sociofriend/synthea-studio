/* Loudness after ITU-R BS.1770 (K-weighted, gated) and a 4× oversampled true peak, for the MP4 export's level. */

/** K-weighting at 48 kHz: the BS.1770 head shelf, then its high-pass. */
const K = [[[1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, .73248077421585]],
  [[1, -2, 1], [-1.99004745483398, .99007225036621]]];
function kWeighted(x) {
  const y = Float32Array.from(x);
  for (const [[b0, b1, b2], [a1, a2]] of K) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < y.length; i++) { const v = y[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; } }
  return y;
}

/** Integrated loudness in LUFS of 48 kHz channels: 400 ms blocks every 100 ms, gated at -70 LUFS and 10 LU below. */
export function integrated(channels, sr = 48000) {
  const k = channels.map(kWeighted), n = k[0].length, size = Math.round(sr * .4), hop = Math.round(sr * .1), z = [];
  for (let s = 0; s + size <= n; s += hop) { let sum = 0; for (const c of k) for (let i = s; i < s + size; i++) sum += c[i] * c[i]; z.push(sum / size); }
  const lufs = v => -.691 + 10 * Math.log10(v), mean = a => a.reduce((p, v) => p + v, 0) / a.length;
  const loud = z.filter(v => lufs(v) > -70); if (!loud.length) return -Infinity;
  const rel = lufs(mean(loud)) - 10, gated = loud.filter(v => lufs(v) > rel);
  return lufs(mean(gated));
}

/** True peak in dBTP: each sample and three points between, by a 48-tap windowed-sinc interpolator (BS.1770 Annex 2). */
const TAPS = 12, PHASES = [.25, .5, .75].map(f => Array.from({ length: TAPS }, (_, j) => { const x = j - TAPS / 2 + 1 - f;
  const sinc = Math.sin(Math.PI * x) / (Math.PI * x), w = .5 + .5 * Math.cos(Math.PI * x / (TAPS / 2)); return sinc * w; }));
export function truePeak(channels) {
  let peak = 0;
  for (const c of channels) for (let i = 0; i < c.length; i++) { peak = Math.max(peak, Math.abs(c[i]));
    if (i < TAPS / 2 - 1 || i + TAPS / 2 >= c.length) continue;
    for (const h of PHASES) { let v = 0; for (let j = 0; j < TAPS; j++) v += h[j] * c[i - TAPS / 2 + 1 + j]; peak = Math.max(peak, Math.abs(v)); } }
  return 20 * Math.log10(peak || 1e-9);
}

/** Brings channels to `target` LUFS without letting the true peak pass `ceiling` dBTP; returns what it measured and the gain. */
export function normalize(channels, target = -16, ceiling = -1, sr = 48000) {
  const lufs = integrated(channels, sr), tp = truePeak(channels);
  const db = Number.isFinite(lufs) ? Math.min(target - lufs, ceiling - tp) : 0, g = Math.pow(10, db / 20);
  for (const c of channels) for (let i = 0; i < c.length; i++) c[i] *= g;
  return { lufs, tp, gain: db };
}
