/* Free-month giveaway form. Talks only to the Aethéa giveaway Worker; Turnstile loads only once someone starts the form. */
(() => {
  "use strict";
  const section = document.getElementById("gift");
  if (!section) return;
  const API = (section.dataset.api || "").replace(/\/+$/, "");
  const SITEKEY = section.dataset.sitekey || "";
  if (!API || !SITEKEY) return; // Stays hidden until the Worker is set up.
  section.hidden = false;
  document.querySelectorAll("[data-gift-link]").forEach(a => { a.hidden = false; });

  const form = section.querySelector("form");
  const msg = section.querySelector(".gift-msg");
  const done = section.querySelector(".gift-done");
  const btn = form.querySelector("button[type=submit]");
  const box = section.querySelector(".gift-check");
  const EN = {
    "gift.sending": "Getting your code…",
    "gift.again": "This email already has a code. Here it is again.",
    "gift.expires": "Use it before {date}.",
    "gift.copied": "Copied",
    "gift.e.invalid": "Please fill in your first name, last name and a real email, and tick the first box.",
    "gift.e.wait": "One moment: the safety check is still running.",
    "gift.e.captcha": "The safety check didn't pass. Please try once more.",
    "gift.e.today_full": "Today's codes are all taken. Please come back tomorrow.",
    "gift.e.all_gone": "All free months have been given away. Thank you!",
    "gift.e.pool_empty": "New codes are on their way. Please try again in an hour.",
    "gift.e.rate": "Too many tries from this network today. Please try tomorrow.",
    "gift.e.closed": "The giveaway is paused right now.",
    "gift.e.error": "Something went wrong. Please try again in a few minutes.",
  };
  const lang = () => document.documentElement.lang || "en";
  const t = k => ((window.AETHEA_I18N || {})[lang()] || {})[k] || EN[k] || k;
  const say = (k, bad) => { msg.textContent = k ? t(k) : ""; msg.classList.toggle("bad", !!bad); };

  // ---------- Turnstile (loaded on first touch, so visitors who never use the form make no third-party request) ----------
  let token = "", widget = null, loading = false;
  function loadTurnstile() {
    if (loading) return; loading = true;
    window.aetheaTurnstile = () => {
      widget = window.turnstile.render(box, {
        sitekey: SITEKEY, theme: document.documentElement.dataset.theme === "light" ? "light" : "dark", size: "flexible",
        language: lang() === "hy" ? "auto" : lang(),
        callback: v => { token = v; if (msg.dataset.waiting) { delete msg.dataset.waiting; say(""); } },
        "expired-callback": () => { token = ""; }, "error-callback": () => { token = ""; },
      });
    };
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=aetheaTurnstile";
    s.async = true; s.defer = true;
    document.head.appendChild(s);
  }
  // A new page theme redraws the check in the same look.
  addEventListener("aethea:theme", () => {
    if (widget === null || !window.turnstile) return;
    window.turnstile.remove(widget); widget = null; token = ""; window.aetheaTurnstile();
  });
  form.addEventListener("focusin", loadTurnstile, { once: true });
  form.addEventListener("pointerdown", loadTurnstile, { once: true });

  // ---------- Submit ----------
  form.addEventListener("submit", async e => {
    e.preventDefault();
    loadTurnstile();
    const f = new FormData(form);
    const data = {
      firstName: String(f.get("firstName") || "").trim(), lastName: String(f.get("lastName") || "").trim(),
      email: String(f.get("email") || "").trim(), consent: f.get("consent") === "on", news: f.get("news") === "on",
      website: String(f.get("website") || ""), lang: lang(), token,
    };
    if (!data.firstName || !data.lastName || !form.elements.email.checkValidity() || !data.email || !data.consent) return say("gift.e.invalid", true);
    if (!token) { msg.dataset.waiting = "1"; return say("gift.e.wait"); }
    btn.disabled = true; say("gift.sending");
    let out = { status: "error" };
    try {
      const res = await fetch(API + "/claim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      out = await res.json();
    } catch (_) {}
    btn.disabled = false;
    token = ""; if (widget != null && window.turnstile) window.turnstile.reset(widget);
    if ((out.status === "ok" || out.status === "again") && out.code) return show(out);
    say("gift.e." + (EN["gift.e." + out.status] ? out.status : "error"), true);
  });

  function show(out) {
    form.hidden = true; say("");
    done.hidden = false;
    done.querySelector(".gift-code").textContent = out.code;
    // Built here from the known app ID, so the link works even if the Worker sends none.
    done.querySelector(".gift-open").href = "https://apps.apple.com/redeem?ctx=offercodes&id=6829156718&code=" + encodeURIComponent(out.code);
    const note = done.querySelector(".gift-note");
    const parts = [];
    if (out.status === "again") parts.push(t("gift.again"));
    if (out.expiresOn) {
      const d = new Date(out.expiresOn + "T00:00:00Z");
      parts.push(t("gift.expires").replace("{date}", d.toLocaleDateString(lang(), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(/\.$/, "")));
    }
    note.textContent = parts.join(" ");
    done.querySelector("h3").focus();
  }

  const copy = section.querySelector(".gift-copy-btn");
  copy.addEventListener("click", async () => {
    const code = done.querySelector(".gift-code").textContent;
    try { await navigator.clipboard.writeText(code); } catch (_) {
      const r = document.createRange(); r.selectNodeContents(done.querySelector(".gift-code"));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    const label = copy.querySelector("[data-i]"); const old = label.textContent;
    label.textContent = t("gift.copied"); setTimeout(() => { label.textContent = old; }, 1600);
  });
})();
