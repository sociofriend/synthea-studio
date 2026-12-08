// Web access codes shared by the app pages (Aethéa, Prep&Go): a code unlocks the full preview on this site, not the app.
export const ENDPOINT = "https://aethea-giveaway.aethea-app.workers.dev/web-code";
const slot = app => `synthea.unlock.${app}`;
const today = () => new Date().toISOString().slice(0, 10);

/** The saved unlock for `app` ({expiresOn, key?}), or null when there is none or it has expired. */
export function unlocked(app) {
  try {
    const v = JSON.parse(localStorage.getItem(slot(app)) || "null");
    if (v && v.expiresOn >= today()) return v;
    if (v) localStorage.removeItem(slot(app));
  } catch (e) { console.warn("unlock: storage unavailable", e); }
  return null;
}

/** Checks `code` for `app` ("aethea" | "prepgo"); on success saves and returns {ok, expiresOn, source, key?, code?}, else {ok:false, status}.
 *  source "web": opens this site only; "appstore": a real offer code Apple also redeems (its `code` is kept for the redeem link). */
export async function redeem(app, code) {
  let out;
  try {
    const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ app, code: String(code || "").trim() }) });
    out = await res.json();
  } catch (e) {
    return { ok: false, status: "network" };
  }
  if (!out || out.ok !== true) return { ok: false, status: out?.status || "unknown" };
  const source = out.source === "appstore" ? "appstore" : "web";
  const saved = { expiresOn: out.expiresOn, source, ...(out.key ? { key: out.key } : {}), ...(source === "appstore" ? { code: String(code).trim().toUpperCase() } : {}) };
  try { localStorage.setItem(slot(app), JSON.stringify(saved)); } catch (e) { console.warn("unlock: not saved", e); }
  return { ok: true, ...saved };
}

/** Forgets the unlock for `app`. */
export function lock(app) {
  try { localStorage.removeItem(slot(app)); } catch (e) { console.warn("unlock: storage unavailable", e); }
}
