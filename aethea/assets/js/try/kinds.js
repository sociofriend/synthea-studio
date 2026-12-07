/* Aethéa's sounds, groups, tints and free tier, as in SoundKind.swift, Components.swift and FreeTier.swift. */
import { P, mix, spectrum } from "./visualizer.js";

export const GROUPS = [
  ["nature", "Nature & Noise", ["whiteNoise", "pinkNoise", "brownNoise", "ocean", "wind", "rain", "stream", "fireplace", "birds", "crickets", "thunder"]],
  ["tones", "Calm Tones", ["warmPad", "deepDrone", "shimmer"]],
  ["notes", "Notes", ["windChimes", "singingBowl", "kalimba", "musicBox", "softPiano"]],
  ["instruments", "Instruments", ["piano", "guitar", "violin", "cello", "saxophone"]],
  ["create", "Aria", ["notes"]], ["beats", "Pulse", ["beats"]], ["voice", "My Voice", ["voice"]],
];
export const TITLE = {
  whiteNoise: "White Noise", pinkNoise: "Pink Noise", brownNoise: "Brown Noise", ocean: "Ocean Waves", wind: "Wind", rain: "Rain",
  stream: "Stream", fireplace: "Fireplace", birds: "Birds", crickets: "Crickets", thunder: "Distant Thunder", warmPad: "Warm Pad",
  deepDrone: "Deep Hum", shimmer: "Shimmer", windChimes: "Wind Chimes", singingBowl: "Singing Bowl", kalimba: "Kalimba",
  musicBox: "Music Box", softPiano: "Soft Piano", notes: "Aria", piano: "Piano", guitar: "Guitar", violin: "Violin", cello: "Cello",
  saxophone: "Saxophone", beats: "Beats", voice: "My Voice",
};
const freeCount = n => n > 0 ? Math.max(1, Math.ceil(n * .3)) : 0;
/** Sounds anyone can play: the first 30% of each shelf group, plus Aria and Pulse. */
export const FREE = new Set(["notes", "beats", ...GROUPS.slice(0, 4).flatMap(([, , k]) => k.slice(0, freeCount(k.length)))]);
const TINT = {};
for (const [cat, , kinds] of GROUPS) kinds.forEach((k, i) => {
  const f = i / Math.max(kinds.length - 1, 1);
  TINT[k] = { nature: mix(P.pearl, P.deepIce, f), tones: spectrum(.55 + f * .45), notes: mix(P.violet, P.pearl, f * .7),
    instruments: mix(P.icy, P.deepViolet, f * .8), create: mix(P.violet, P.icy, .25), beats: mix(P.deepViolet, P.icy, .2),
    voice: mix(P.pearl, P.violet, .3) }[cat];
});
export const tint = k => TINT[k] || P.pearl;
export const usesGrid = k => k === "notes" || k === "beats" || GROUPS[3][2].includes(k);
