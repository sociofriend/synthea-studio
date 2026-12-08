/* Aethéa site behaviour: language, reveal, hero sky, layer lanes, lightbox. No trackers, no network calls. */
(() => {
  "use strict";

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LANGS = ["en", "ru", "hy"];
  const KEY = "aethea.lang";
  const THEME_KEY = "aethea.appearance"; // only set while the visitor's pick differs from the system look
  let currentLang = "en";

  // ---------- Language ----------
  const english = new Map();
  document.querySelectorAll("[data-i]").forEach(el => english.set(el, el.textContent));
  document.querySelectorAll("[data-i-alt]").forEach(el => english.set(el, el.getAttribute("alt")));
  const englishAria = new Map();
  document.querySelectorAll("[data-i-aria]").forEach(el => englishAria.set(el, el.getAttribute("aria-label")));
  const metaDesc = document.querySelector("meta[name=description]");
  const enDesc = metaDesc && metaDesc.content;
  const enTitle = document.title;

  function pickLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) return q;
    try { const s = localStorage.getItem(KEY); if (LANGS.includes(s)) return s; } catch (_) {}
    for (const l of navigator.languages || [navigator.language || "en"]) {
      const code = String(l).slice(0, 2).toLowerCase();
      if (LANGS.includes(code)) return code;
    }
    return "en";
  }

  function applyLang(lang) {
    currentLang = lang;
    const dict = (window.AETHEA_I18N || {})[lang] || {};
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i]").forEach(el => {
      const v = dict[el.dataset.i]; el.textContent = v != null ? v : english.get(el);
    });
    document.querySelectorAll("[data-i-alt]").forEach(el => {
      const v = dict[el.dataset.iAlt]; el.setAttribute("alt", v != null ? v : english.get(el));
    });
    document.querySelectorAll("[data-i-aria]").forEach(el => {
      const v = dict[el.dataset.iAria]; el.setAttribute("aria-label", v != null ? v : englishAria.get(el));
    });
    if (metaDesc) metaDesc.content = dict["meta.desc"] || enDesc;
    // Legal pages keep one article per language.
    document.querySelectorAll("article[data-lang]").forEach(a => { a.hidden = a.dataset.lang !== lang; });
    const docKey = document.body.dataset.doc;
    document.title = docKey && dict["doc." + docKey] ? dict["doc." + docKey] + " · Aethéa" : enTitle;
    document.querySelectorAll("[data-set-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.setLang === lang)));
    if (typeof syncThemeLabel === "function") syncThemeLabel();
  }

  document.querySelectorAll("[data-set-lang]").forEach(b => b.addEventListener("click", () => {
    const l = b.dataset.setLang;
    try { localStorage.setItem(KEY, l); } catch (_) {}
    applyLang(l);
  }));

  // ---------- App Store badge per device ----------
  // One universal App Store record (id6829156718); only the badge and the page's platform differ.
  // iPadOS Safari reports itself as a Mac, so a Mac with a touch screen is an iPad.
  (() => {
    const ua = navigator.userAgent || "";
    const uaPlatform = (navigator.userAgentData && navigator.userAgentData.platform) || "";
    const touch = navigator.maxTouchPoints > 1;
    const ios = /iPhone|iPod/.test(ua) ? "iphone"
      : (/iPad/.test(ua) || (/Macintosh/.test(ua) && touch)) ? "ipad" : null;
    const mac = !ios && (/Macintosh|Mac OS X/.test(ua) || uaPlatform === "macOS");
    if (!ios && !mac) return; // Windows, Android, Linux: show both badges.
    document.querySelectorAll("a[data-store]").forEach(a => {
      a.hidden = a.dataset.store !== (mac ? "mac" : "ios");
      if (ios && a.dataset.store === "ios") a.href = "https://apps.apple.com/app/id6829156718?platform=" + ios;
    });
  })();

  // ---------- Light / Dark theme: follows the system, live, until the visitor picks one ----------
  const themeBtn = document.getElementById("themeToggle");
  const themeMeta = document.querySelector("meta[name=theme-color]");
  const systemLight = matchMedia("(prefers-color-scheme: light)");
  const systemTheme = () => systemLight.matches ? "light" : "dark";
  const savedTheme = () => { try { const t = localStorage.getItem(THEME_KEY); return t === "light" || t === "dark" ? t : null; } catch (_) { return null; } };
  const getTheme = () => document.documentElement.dataset.theme === "light" ? "light" : "dark";
  function syncThemeLabel() {
    if (!themeBtn) return;
    const isLight = getTheme() === "light";
    const dict = (window.AETHEA_I18N || {})[currentLang] || {};
    const label = isLight ? (dict["theme.toDark"] || "Switch to dark appearance") : (dict["theme.toLight"] || "Switch to light appearance");
    themeBtn.setAttribute("aria-pressed", String(isLight));
    themeBtn.setAttribute("aria-label", label);
    themeBtn.title = label;
  }
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    if (themeMeta) themeMeta.content = t === "light" ? "#F5F6FA" : "#090B10";
    syncThemeLabel();
    dispatchEvent(new Event("aethea:theme"));
    dispatchEvent(new Event("resize"));
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const t = getTheme() === "light" ? "dark" : "light";
      // Picking the system's own look goes back to following the system.
      try { if (t === systemTheme()) localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, t); } catch (_) {}
      applyTheme(t);
    });
  }
  systemLight.addEventListener("change", () => { if (!savedTheme()) applyTheme(systemTheme()); });
  try { localStorage.removeItem("aethea.theme"); } catch (_) {} // old key: it was saved on every visit, not only on a pick
  applyTheme(savedTheme() || systemTheme());
  applyLang(pickLang());
  // Legal pages repeat section ids per language: jump to the one in the visible article (e.g. privacy.html#giveaway).
  if (/^#[\w-]+$/.test(location.hash)) {
    const box = document.querySelector(`article[data-lang="${currentLang}"]`);
    const target = box && box.querySelector(`[id="${location.hash.slice(1)}"]`);
    if (target) requestAnimationFrame(() => target.scrollIntoView());
  }

  // ---------- Pronunciation ("Hear it") ----------
  const sayBtn = document.getElementById("sayIt");
  if (sayBtn && "speechSynthesis" in window) {
    sayBtn.hidden = false;
    sayBtn.addEventListener("click", () => {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance("ay thay uh");
      u.lang = "en-US"; u.rate = 0.82;
      const voice = speechSynthesis.getVoices().find(v => v.lang === "en-US" && /female|samantha|zira|aria|jenny/i.test(v.name));
      if (voice) u.voice = voice;
      u.onstart = () => sayBtn.setAttribute("aria-busy", "true");
      u.onend = u.onerror = () => sayBtn.removeAttribute("aria-busy");
      speechSynthesis.speak(u);
    });
  }

  // ---------- Header border on scroll ----------
  const bar = document.querySelector(".bar");
  const onScroll = () => bar && bar.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // ---------- Reveal on scroll ----------
  const reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) reveals.forEach(el => el.classList.add("in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); e.target.classList.remove("pre"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    // Only content below the first screen waits to fade in; the first view is complete at rest.
    reveals.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("pre"); io.observe(el); } else el.classList.add("in"); });
  }

  // ---------- Gentle 3D tilt on screenshots, glow on cards ----------
  if (!reduceMotion && matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".tilt").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(1400px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
    document.querySelectorAll(".card").forEach(c => c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", `${e.clientX - r.left}px`); c.style.setProperty("--my", `${e.clientY - r.top}px`);
    }));
  }

  // ---------- Lightbox ----------
  const box = document.getElementById("lightbox");
  if (box && box.showModal) {
    const big = box.querySelector("img");
    document.querySelectorAll(".zoom").forEach(z => z.addEventListener("click", () => {
      const img = z.tagName === "IMG" ? z : z.querySelector("img");
      big.src = img.currentSrc || img.src; big.alt = img.alt; box.showModal();
    }));
    box.addEventListener("click", () => box.close());
  }

  // ---------- Canvas helpers ----------
  function fit(canvas) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }
  function whenVisible(el, cb) {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    new IntersectionObserver(es => cb(es[0].isIntersecting)).observe(el);
  }

  // ---------- Shared Web Audio unlock & gentle audio coordinator ----------
  let actx = null, bus = null;
  function audio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || !window.AetheaSynth) return null;
      actx = new AC();
      bus = window.AetheaSynth.bus(actx);
    }
    if (actx.state === "suspended") {
      try {
        const b = actx.createBuffer(1, 1, 22050), s = actx.createBufferSource();
        s.buffer = b; s.connect(actx.destination); s.start(0);
      } catch (_) {}
      actx.resume().catch(() => {});
    }
    return actx;
  }
  function withAudio(fn) {
    const ctx = audio(); if (!ctx) return;
    if (ctx.state === "running") fn(ctx);
    else ctx.resume().then(() => fn(ctx)).catch(() => {});
  }

  let stopHeroSound = () => {}, stopLanesSound = () => {};
  function stopLiveSounds() {
    document.querySelectorAll(".live.sound").forEach(h => {
      h.classList.remove("sound");
      const hb = h.querySelector(".hear");
      if (hb) hb.setAttribute("aria-pressed", "false");
    });
  }
  function stopAllSound(except) {
    if (except !== "hero") stopHeroSound();
    if (except !== "lanes") stopLanesSound();
    if (except !== "live") stopLiveSounds();
    if (except !== "try") document.dispatchEvent(new CustomEvent("aethea:stop-try"));
  }
  // The Try section (try/try.js) plays through its own engine: one sound source at a time.
  document.addEventListener("aethea:play-try", () => stopAllSound("try"));

  // ---------- Hero sky: Aethéa logo note (pearl, stem, 3 flowing flag ribbons), orbit, hanging pearls ----------
  const sky = document.getElementById("sky");
  if (sky) {
    const stars = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.1 + .2, p: Math.random() * 6.28 }));
    const hangers = Array.from({ length: 5 }, (_, i) => ({ x: .54 + i * .09, len: .14 + (i % 3) * .08, r: 2 + (i % 2) * 1.4, p: i * 1.3 }));
    const heroSection = sky.closest(".hero");
    const heroHear = document.getElementById("heroHear");
    let mx = 0, my = 0, visible = true, t0 = performance.now();
    let heroPlaying = false, heroTimer = null, heroStep = 0, heroPulseAt = -9;
    const HERO_CHORDS = [
      [130.81, 164.81, 196.0, 246.94],
      [174.61, 220.0, 261.63, 329.63],
      [220.0, 261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66, 329.63]
    ];
    const HERO_NOTES = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 493.88];
    function tickHeroAudio() {
      const s = heroStep++;
      withAudio(ctx => {
        const t = ctx.currentTime + 0.03;
        if (s % 4 === 0) {
          window.AetheaSynth.play(ctx, bus, "pad", t, HERO_CHORDS[(s / 4) % HERO_CHORDS.length]);
          heroPulseAt = performance.now() / 1000;
        }
        if (s % 8 === 0) window.AetheaSynth.play(ctx, bus, "ocean", t);
        window.AetheaSynth.play(ctx, bus, "chime", t, [HERO_NOTES[s % HERO_NOTES.length]]);
      });
    }
    function setHeroSound(on) {
      if (on === heroPlaying) return;
      heroPlaying = on;
      if (heroHear) heroHear.setAttribute("aria-pressed", String(on));
      if (on) {
        stopAllSound("hero");
        heroStep = 0; tickHeroAudio();
        heroTimer = setInterval(tickHeroAudio, 720);
      } else if (heroTimer) {
        clearInterval(heroTimer); heroTimer = null;
      }
    }
    stopHeroSound = () => setHeroSound(false);
    if (heroHear) heroHear.addEventListener("click", e => { e.stopPropagation(); setHeroSound(!heroPlaying); });
    if (heroSection) heroSection.addEventListener("click", e => {
      if (e.target.closest("a, button")) return;
      setHeroSound(!heroPlaying);
    });

    addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
    whenVisible(sky, v => {
      visible = v;
      if (!v) setHeroSound(false);
      if (v) requestAnimationFrame(draw);
    });

    function draw(now) {
      const { ctx, w, h } = fit(sky);
      const t = reduceMotion ? 4 : (now - t0) / 1000;
      const light = getTheme() === "light";
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * .65, h * .42, 0, w * .65, h * .42, Math.max(w, h) * .85);
      if (light) { g.addColorStop(0, "#E7EDF9"); g.addColorStop(1, "#F5F6FA"); }
      else { g.addColorStop(0, "#151a28"); g.addColorStop(1, "#090B10"); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        ctx.globalAlpha = (light ? .18 : .25) + (light ? .22 : .35) * (0.5 + 0.5 * Math.sin(t * .8 + s.p));
        ctx.fillStyle = light ? "#6A7A96" : "#DCE3EC";
        ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, 6.28); ctx.fill();
      }
      ctx.globalAlpha = 1;

      const narrow = w < 760;
      const R = narrow ? Math.min(w * .115, 48) : Math.min(w, h) * .155;
      const cx = (narrow ? w * .44 : w * .69) + mx * (narrow ? 6 : 16);
      const cy = (narrow ? Math.max(R * 2.55, 134) : Math.max(R * 2.5, h * .48)) + my * (narrow ? 4 : 10);

      // Subtle outer dotted orbit (from the Aethéa icon).
      ctx.save();
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.ellipse(cx + R * .12, cy - R * .08, R * 2.55, R * .56, -.12, 0, Math.PI * 2);
      ctx.strokeStyle = light ? "rgba(43,108,176,.22)" : "rgba(220,227,236,.20)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Hanging pearls on silver threads.
      hangers.forEach((hg, idx) => {
        const sway = Math.sin(t * .6 + hg.p) * 3.5;
        const hx = narrow ? (0.14 + idx * 0.18) * w : hg.x * w + mx * 10;
        const hy = (narrow ? (0.07 + (idx % 3) * 0.04) * h : hg.len * h) + Math.sin(t * .9 + hg.p) * 3;
        ctx.strokeStyle = light ? "rgba(43,108,176,.22)" : "rgba(220,227,236,.22)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(hx, 0); ctx.lineTo(hx + sway, hy); ctx.stroke();
        ctx.fillStyle = light ? "#FFFFFF" : "#F6F7FB";
        ctx.shadowColor = light ? "rgba(43,108,176,.45)" : "#9CCBFF"; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(hx + sway, hy, hg.r, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0;
      });

      // Logo note geometry: vertical stem rising from the right side of the pearl + 3 smoothly sweeping flag ribbons.
      const stemX = cx + R * 0.88;
      const stemTop = Math.max(16, cy - R * 2.3);
      const ribbons = light
        ? [{ rgb: "12,17,27", a: .72 }, { rgb: "43,108,176", a: .82 }, { rgb: "104,85,201", a: .78 }]
        : [{ rgb: "246,247,251", a: .92 }, { rgb: "156,203,255", a: .88 }, { rgb: "184,167,248", a: .86 }];

      // Faint suspension thread above the note stem.
      ctx.strokeStyle = light ? "rgba(12,17,27,.16)" : "rgba(246,247,251,.22)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(stemX, 0); ctx.lineTo(stemX, stemTop); ctx.stroke();

      // Three flowing note-flag ribbons: smooth C1 curve from stem top around the right and out into undulating wave threads.
      ribbons.forEach((rb, k) => {
        const sy = stemTop + k * R * 0.22;
        const sway = Math.sin(t * .55 + k * .9) * R * 0.05;
        const apexX = cx + R * (2.02 + k * 0.14) + sway;
        const apexY = cy - R * (0.28 - k * 0.08);
        const turnX = cx + R * (0.72 + k * 0.10);
        const turnY = cy + R * (1.36 + k * 0.22) + Math.cos(t * .45 + k) * 4;
        const leftStart = narrow ? w * 0.04 : w * 0.34;
        const grad = ctx.createLinearGradient(leftStart, 0, apexX, 0);
        grad.addColorStop(0, `rgba(${rb.rgb},0)`);
        grad.addColorStop(0.25, `rgba(${rb.rgb},${rb.a * 0.55})`);
        grad.addColorStop(1, `rgba(${rb.rgb},${rb.a})`);

        ctx.beginPath();
        ctx.moveTo(stemX, sy);
        // Upper sweep from stem top out to the rightmost apex (vertical tangent at apex).
        ctx.bezierCurveTo(
          stemX + R * 0.85, sy + R * 0.14,
          apexX, sy + R * 0.55,
          apexX, apexY
        );
        // Lower sweep from rightmost apex smoothly into horizontal leftward tangent at (turnX, turnY).
        ctx.bezierCurveTo(
          apexX, turnY - R * 0.12,
          turnX + R * 0.95, turnY,
          turnX, turnY
        );
        // Continue smoothly leftward into a gentle musical wave (zero elbow because tangent starts horizontal).
        const segs = 28;
        for (let i = 1; i <= segs; i++) {
          const u = i / segs;
          const x = turnX - u * (turnX - leftStart);
          const envWave = Math.sin(u * Math.PI); // 0 at u=0 for smooth C1 join
          const y = turnY + Math.sin(u * 6.28 * 1.25 - t * (.55 + k * .12) + k * 1.4) * (10 + k * 2.5) * envWave;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = grad;
        ctx.lineWidth = k === 0 ? 2.1 : 1.5;
        ctx.shadowColor = `rgba(${rb.rgb},${light ? .3 : .75})`;
        ctx.shadowBlur = heroPlaying ? 14 : 8;
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      // Crisp vertical note stem (from pearl right edge up to stemTop).
      const stemGrad = ctx.createLinearGradient(0, stemTop, 0, cy);
      stemGrad.addColorStop(0, light ? "rgba(12,17,27,.82)" : "rgba(246,247,251,.92)");
      stemGrad.addColorStop(1, light ? "rgba(43,108,176,.55)" : "rgba(220,227,236,.65)");
      ctx.strokeStyle = stemGrad;
      ctx.lineWidth = Math.max(2, R * 0.034);
      ctx.shadowColor = light ? "rgba(43,108,176,.28)" : "rgba(156,203,255,.55)";
      ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(stemX, stemTop); ctx.lineTo(stemX, cy); ctx.stroke();
      ctx.shadowBlur = 0;

      // Halo + playing pulse ring.
      const halo = ctx.createRadialGradient(cx, cy, R * .8, cx, cy, R * 2.6);
      halo.addColorStop(0, light ? "rgba(43,108,176,.14)" : "rgba(156,203,255,.18)");
      halo.addColorStop(1, "rgba(156,203,255,0)");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, R * 2.6, 0, 6.28); ctx.fill();

      const pulseAge = performance.now() / 1000 - heroPulseAt;
      if (heroPlaying && pulseAge >= 0 && pulseAge < 2.4) {
        const pf = 1 - pulseAge / 2.4;
        ctx.beginPath(); ctx.arc(cx, cy, R * (1.05 + pulseAge * 0.55), 0, 6.28);
        ctx.strokeStyle = light ? `rgba(104,85,201,${pf * .45})` : `rgba(184,167,248,${pf * .55})`;
        ctx.lineWidth = 1.6; ctx.stroke();
      }

      // Orbit (back half).
      const tilt = -.32 + Math.sin(t * .15) * .05;
      const orbit = (from, to) => {
        ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.75, R * .42, tilt, from, to);
        ctx.strokeStyle = light ? "rgba(43,108,176,.48)" : "rgba(220,227,236,.55)";
        ctx.lineWidth = 1.3; ctx.stroke();
      };
      orbit(Math.PI, Math.PI * 2);

      // Opal pearl (notehead).
      const pg = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .05, cx, cy, R);
      if (light) {
        pg.addColorStop(0, "#FFFFFF"); pg.addColorStop(.4, "#EDF1FA"); pg.addColorStop(.78, "#C6D3EB"); pg.addColorStop(1, "#8D9CC4");
      } else {
        pg.addColorStop(0, "#FFFFFF"); pg.addColorStop(.35, "#EEE6F0"); pg.addColorStop(.7, "#C9D3EA"); pg.addColorStop(1, "#8F98C8");
      }
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.fill();
      // Lissajous signal inside the pearl.
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R * .98, 0, 6.28); ctx.clip();
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const a = i / 240 * 6.28;
        const x = cx + Math.sin(3 * a + t * .25) * R * .62, y = cy + Math.sin(2 * a) * R * .42;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = light ? "rgba(104,85,201,.42)" : "rgba(124,110,200,.45)"; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();

      // Orbit (front half) with a small moon.
      orbit(0, Math.PI);
      const ma = t * .35;
      const ox = Math.cos(ma) * R * 1.75, oy = Math.sin(ma) * R * .42;
      const mxp = cx + ox * Math.cos(tilt) - oy * Math.sin(tilt), myp = cy + ox * Math.sin(tilt) + oy * Math.cos(tilt);
      ctx.fillStyle = light ? "#FFFFFF" : "#F6F7FB";
      ctx.shadowColor = light ? "#6855C9" : "#B8A7F8"; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(mxp, myp, Math.max(3, R * .07), 0, 6.28); ctx.fill(); ctx.shadowBlur = 0;

      if (visible && !reduceMotion) requestAnimationFrame(draw);
    }
    addEventListener("resize", () => requestAnimationFrame(draw));
  }

  // ---------- Layer lanes ----------
  const lanes = document.querySelectorAll(".lane");
  if (lanes.length) {
    const seeds = {};
    let laneTimer = null, laneStep = 0;
    const activeKinds = () => new Set(Array.from(lanes).filter(l => l.getAttribute("aria-pressed") === "true").map(l => l.dataset.kind));
    const LANE_CHORDS = [[130.81, 164.81, 196.0], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66], [130.81, 164.81, 196.0]];
    const LANE_KALIMBA = [523.25, 659.25, 587.33, 440.0, 392.0, 523.25];
    function tickLanes() {
      const active = activeKinds();
      if (!active.size) { stopLanesSound(); return; }
      const s = laneStep++;
      withAudio(ctx => {
        const t = ctx.currentTime + 0.03;
        if (active.has("rain") && s % 2 === 0) window.AetheaSynth.play(ctx, bus, "rain", t);
        if (active.has("ocean") && s % 10 === 0) window.AetheaSynth.play(ctx, bus, "ocean", t);
        if (active.has("pad") && s % 8 === 0) window.AetheaSynth.play(ctx, bus, "pad", t, LANE_CHORDS[(s / 8) % LANE_CHORDS.length]);
        if (active.has("pluck") && [0, 3, 6, 10, 13].includes(s % 16)) window.AetheaSynth.play(ctx, bus, "tongue", t, [LANE_KALIMBA[s % LANE_KALIMBA.length]]);
        if (active.has("beat")) {
          if (s % 8 === 0) window.AetheaSynth.play(ctx, bus, "kick", t);
          if (s % 8 === 4) window.AetheaSynth.play(ctx, bus, "hat", t);
        }
      });
    }
    stopLanesSound = () => { if (laneTimer) { clearInterval(laneTimer); laneTimer = null; } };
    lanes.forEach(l => {
      l.addEventListener("click", () => {
        l.setAttribute("aria-pressed", String(l.getAttribute("aria-pressed") !== "true"));
        if (activeKinds().size) {
          stopAllSound("lanes");
          if (!laneTimer) { laneStep = 0; tickLanes(); laneTimer = setInterval(tickLanes, 440); }
        } else {
          stopLanesSound();
        }
      });
      seeds[l.dataset.kind] = Array.from({ length: 64 }, () => Math.random());
    });
    let on = false;
    requestAnimationFrame(paint);
    whenVisible(document.getElementById("lanes"), v => { const was = on; on = v; if (!v) stopLanesSound(); if (v && !was) requestAnimationFrame(paint); });
    function paint(now) {
      const t = reduceMotion ? 2 : now / 1000;
      lanes.forEach(l => {
        const cv = l.querySelector("canvas"); const { ctx, w, h } = fit(cv);
        const col = getComputedStyle(l).getPropertyValue("--c").trim();
        const live = l.getAttribute("aria-pressed") === "true";
        const amp = live ? 1 : .25, mid = h / 2, k = l.dataset.kind, sd = seeds[k];
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.5;
        if (k === "rain") {
          for (let i = 0; i < 64; i++) {
            const x = ((sd[i] * w + t * 40 * (0.6 + sd[(i + 7) % 64])) % w);
            const y = ((sd[(i + 3) % 64] * h + t * 60 * (0.5 + sd[i])) % h);
            ctx.globalAlpha = .35 + .5 * sd[(i + 11) % 64];
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 6 * amp); ctx.stroke();
          }
          ctx.globalAlpha = 1;
        } else if (k === "beat") {
          const step = w / 16, phase = (t * 2) % 16;
          for (let i = 0; i < 16; i++) {
            const hit = [0, 4, 6, 8, 12, 14].includes(i);
            const glow = Math.max(0, 1 - Math.abs(((phase - i + 16) % 16)) / 1.5);
            const bh = (hit ? .75 : .25) * h * amp * (0.7 + .3 * glow);
            ctx.globalAlpha = hit ? .5 + .5 * glow : .25;
            ctx.fillRect(i * step + 2, mid - bh / 2, step - 4, bh);
          }
          ctx.globalAlpha = 1;
        } else if (k === "pluck") {
          for (let i = 0; i < 10; i++) {
            const x = ((sd[i] * w + t * 30) % (w + 60)) - 30;
            const life = (t * .7 + sd[i + 10] * 5) % 3 / 3;
            const r = 3 + 10 * life;
            ctx.globalAlpha = (1 - life) * .9 * (live ? 1 : .4);
            ctx.beginPath(); ctx.arc(x, mid + (sd[i + 20] - .5) * h * .5, r, 0, 6.28); ctx.stroke();
          }
          ctx.globalAlpha = 1;
        } else {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 3) {
            const u = x / w;
            const y = k === "ocean"
              ? mid + Math.sin(u * 6.28 * 1.5 - t * .9) * h * .32 * amp * (0.6 + .4 * Math.sin(t * .3))
              : mid + (Math.sin(u * 6.28 * 3 - t * 1.4) * .22 + Math.sin(u * 6.28 * 5 + t) * .1) * h * amp;
            x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.shadowColor = col; ctx.shadowBlur = live ? 8 : 0; ctx.stroke(); ctx.shadowBlur = 0;
        }
      });
      if (on && !reduceMotion) requestAnimationFrame(paint);
    }
  }

  // ---------- Live screenshots ----------
  // Coordinates are measured on each capture (px on a reference width), so overlays sit on the real cells, tongues and keys.
  const LIVE = {
    pulse: { W: 1400, H: 628, ms: 190, cols: 16, x0: 89, pitch: 68.94, cw: 64, top: 259, bottom: 592,
      rows: [271, 302, 333, 364, 395, 426, 456, 487, 518, 549, 579], rh: 26,
      hits: [[2, 2, "184,167,248"], [6, 2, "184,167,248"], [10, 2, "184,167,248"], [14, 2, "184,167,248"],
             [4, 6, "156,203,255"], [12, 6, "156,203,255"], [0, 10, "246,247,251"], [4, 10, "246,247,251"], [8, 10, "246,247,251"], [12, 10, "246,247,251"]] },
    aria: { W: 1400, H: 851, ms: 260, cols: 16, x0: 91, pitch: 80.3, cw: 73, top: 287, bottom: 622,
      rows: [305, 348, 390, 433, 476, 519, 562, 605], rh: 34,
      hits: [[0, 7], [2, 5], [4, 3], [6, 0], [8, 3], [10, 5], [12, 7], [14, 3]].map(([c, r]) => [c, r, "184,167,248"]),
      pads: [[91, 406], [415, 730], [738, 1052], [1061, 1376]], padY: [706, 800] },
    tongue: { W: 1400, H: 964, ms: 240, cols: 16, x0: 634, pitch: 45.7, cw: 41, top: 135, bottom: 770,
      rows: Array.from({ length: 11 }, (_, i) => 743 - (10 - i) * 58.1), rh: 52,   // index 0 = Tongue 11 … 10 = Tongue 1
      hits: [[0, 1], [4, 3], [8, 5], [12, 6], [13, 7], [14, 8], [15, 9]].map(([c, t]) => [c, 11 - t, "156,203,255", t]),
      tongues: { 1: [263, 750], 2: [360, 738], 3: [165, 738], 4: [427, 662], 5: [97, 663], 6: [443, 563], 7: [81, 563], 8: [406, 462], 9: [118, 462], 10: [317, 405], 11: [208, 405] } },
    friends: { W: 1400, H: 1061, ms: 420,
      faces: [[572, 703, "240,110,110"], [679, 626, "245,160,80"], [786, 548, "240,210,80"], [892, 474, "120,200,110"],
              [999, 403, "100,200,215"], [1106, 330, "100,140,240"], [1213, 256, "170,120,240"], [1320, 181, "245,130,150"]], r: 50 },
    // The note circle: 12 notes clockwise from Do at the top (centre 245,589, radius 158); keys are the matching piano keys.
    piano: { W: 1400, H: 979, ms: 420, cx: 245, cy: 589, cr: 158,
      white: { top: 300, bottom: 420, w: 52 }, black: { top: 100, bottom: 290, w: 34 },
      keys: [[540, 0], [569, 1], [597, 0], [626, 1], [655, 0], [712, 0], [741, 1], [769, 0], [798, 1], [826, 0], [856, 1], [883, 0], [940, 0]],
      rgb: ["240,96,96", "160,110,90", "225,215,90", "130,150,90", "120,200,110", "100,190,150", "90,140,150", "100,140,240", "70,70,170", "150,100,230", "140,80,170", "235,110,170", "240,96,96"],
      chords: [[0, 4, 7], [0, 4, 9], [0, 5, 9], [0, 4, 7]],
      sky: [515, 470, 1370, 820], band: [512, 842, 1373, 925] },
    listen: { W: 1400, H: 690, ms: 720, glows: [[328, 410, 200], [968, 182, 70]] },
  };

  function fxBox(host, cls, x, y, w, h, cfg, rgb) {
    const el = document.createElement("i");
    el.className = "fx " + cls;
    Object.assign(el.style, { left: (x / cfg.W * 100) + "%", top: (y / cfg.H * 100) + "%", width: (w / cfg.W * 100) + "%", height: (h / cfg.H * 100) + "%" });
    if (rgb) el.style.setProperty("--rgb", rgb);
    host.appendChild(el); return el;
  }
  const flash = el => { el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); if (el.classList.contains("fx-hit") || el.classList.contains("fx-key")) setTimeout(() => el.classList.remove("on"), 140); };

  function setupLive(host) {
    const kind = host.dataset.anim, c = LIVE[kind]; if (!c) return null;
    if (kind === "listen") {
      c.glows.forEach(([x, y, r]) => { fxBox(host, "fx-glow", x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8, c); fxBox(host, "fx-wave", x - r, y - r, r * 2, r * 2, c); });
      const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 493.88];
      let i = 0;
      return () => {
        const s = i++;
        if (s % 4 === 0) play(host, "pad", PAD_HZ[(s / 4) % PAD_HZ.length]);
        if (s % 8 === 0) play(host, "ocean");
        play(host, "chime", [notes[s % notes.length]]);
      };
    }
    if (kind === "friends") {
      const rings = c.faces.map(([x, y, rgb]) => fxBox(host, "fx-ring", x - c.r, y - c.r, c.r * 2, c.r * 2, c, rgb));
      const notes = c.faces.map(([x, y, rgb]) => { const n = fxBox(host, "fx-note", x + c.r * .6, y - c.r * 1.3, 40, 40, c, rgb); n.textContent = "♪"; return n; });
      const order = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1];
      const hz = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
      let i = 0; return () => { const k = order[i++ % order.length]; flash(rings[k]); flash(notes[k]); play(host, "voice", [hz[k]]); };
    }
    if (kind === "piano") {
      const hz = n => 261.63 * Math.pow(2, n / 12);
      const keys = c.keys.map(([x, blk]) => { const k = blk ? c.black : c.white; return fxBox(host, "fx-key", x - k.w / 2, k.top, k.w, k.bottom - k.top, c); });
      const dots = c.rgb.slice(0, 12).map((rgb, n) => {
        const a = n * Math.PI / 6, x = c.cx + c.cr * Math.sin(a), y = c.cy - c.cr * Math.cos(a);
        return fxBox(host, "fx-ring", x - 22, y - 22, 44, 44, c, rgb);
      });
      const [bx0, by0, bx1, by1] = c.band;
      const band = fxBox(host, "fx-band", bx0, by0, bx1 - bx0, by1 - by0, c);
      band.innerHTML = '<svg viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M0 10 Q12.5 2 25 10 T50 10 T75 10 T100 10 T125 10 T150 10 T175 10 T200 10 T225 10 T250 10"/></svg>';
      const glyphs = ["♪", "♫", "★", "♥", "✦", "♩"], hues = ["156,203,255", "184,167,248", "245,160,80", "120,200,110", "245,130,150", "240,210,80"];
      const sprite = () => {
        const [x0, y0, x1, y1] = c.sky, g = Math.floor(Math.random() * glyphs.length);
        const el = fxBox(host, "fx-sprite", x0 + Math.random() * (x1 - x0), y0 + Math.random() * (y1 - y0), 40, 40, c, hues[g]);
        el.textContent = glyphs[g]; el.style.animationDuration = (2.4 + Math.random() * 1.6) + "s";
        el.addEventListener("animationend", () => el.remove());
      };
      // One lap of the whole circle (Do to high Do), then the chords, each held for two beats.
      const seq = Array.from({ length: 13 }, (_, n) => [n]).concat(...c.chords.map(ch => [ch, null]), [null, null]);
      let i = 0; return () => {
        const notes = seq[i++ % seq.length]; if (!notes) return;
        notes.forEach(n => { flash(keys[n]); flash(dots[n % 12]); });
        sprite(); if (notes.length > 1) { setTimeout(sprite, 160); setTimeout(sprite, 320); }
        flash(band); play(host, "piano", notes.map(hz));
      };
    }
    // Grid boards: a play head walks the columns; placed notes flash as it passes.
    const col = fxBox(host, "fx-col", c.x0, c.top, c.cw, c.bottom - c.top, c);
    const cells = c.hits.map(([cc, r, rgb]) => ({ cc, row: r, el: fxBox(host, "fx-hit", c.x0 + cc * c.pitch - 4, c.rows[r] - c.rh / 2 - 4, c.cw + 8, c.rh + 8, c, rgb), t: c.hits.find(h => h[0] === cc && h[1] === r)[3] }));
    const pads = (c.pads || []).map(([a, b]) => fxBox(host, "fx-hit", a, c.padY[0], b - a, c.padY[1] - c.padY[0], c, "184,167,248"));
    const tongues = {};
    if (c.tongues) Object.entries(c.tongues).forEach(([t, [x, y]]) => { tongues[t] = fxBox(host, "fx-ring", x - 40, y - 40, 80, 80, c, "156,203,255"); });
    let step = 0;
    return () => {
      const s = step++ % c.cols;
      col.style.left = ((c.x0 + s * c.pitch) / c.W * 100) + "%";
      const notes = [];
      cells.forEach(h => { if (h.cc === s) { flash(h.el); if (h.t && tongues[h.t]) flash(tongues[h.t]); notes.push(h); } });
      if (pads.length && s % 4 === 0) { flash(pads[s / 4]); play(host, "pad", PAD_HZ[s / 4]); }
      if (!notes.length) return;
      if (kind === "pulse") notes.forEach(h => play(host, h.row === 10 ? "kick" : h.row === 6 ? "clap" : "hat"));
      if (kind === "aria") play(host, "voice", notes.map(h => ARIA_HZ[h.row]));
      if (kind === "tongue") play(host, "tongue", notes.map(h => TONGUE_HZ[h.t]));
    };
  }

  // ---------- Instruments you can touch: real Aethéa 3D guitar, 3D dhol, and 11-tongue drum ----------
  const INST = { guitar: { ms: 240 }, dhol: { ms: 190 }, drum: { ms: 300 } };
  const tapSound = (kind, hz) => withAudio(ctx => window.AetheaSynth.play(ctx, bus, kind, ctx.currentTime + 0.02, hz));
  const now = () => performance.now() / 1000;
  function loadInstImg(src, onLoad) {
    const im = new Image(); im.decoding = "async";
    im.onload = () => { if (onLoad) onLoad(); };
    im.src = src; return im;
  }
  function fitBox(im, w, h, pad) {
    const iw = im.naturalWidth || 960, ih = im.naturalHeight || 960;
    const sc = Math.min((w - pad * 2) / iw, (h - pad * 2) / ih);
    const dw = iw * sc, dh = ih * sc;
    return { x: (w - dw) / 2, y: (h - dh) / 2, w: dw, h: dh };
  }

  function guitar(cv) {
    const HZ = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63]; // E A D G B E
    const pl = HZ.map(() => -9);
    const img = loadInstImg("assets/img/inst-guitar.png", () => { const { ctx, w, h } = fit(cv); draw(ctx, w, h, now()); });
    function stringPts(b, i) {
      const f = i / 5;
      const bx = b.x + b.w * (0.205 + f * 0.073), by = b.y + b.h * (0.735 + f * 0.070);
      const nx = b.x + b.w * (0.842 + f * 0.036), ny = b.y + b.h * (0.128 + f * 0.035);
      return { bx, by, nx, ny };
    }
    function draw(ctx, w, h, t) {
      ctx.clearRect(0, 0, w, h);
      const b = fitBox(img, w, h, Math.min(w, h) * 0.05);
      if (img.complete && img.naturalWidth) {
        ctx.save();
        ctx.shadowColor = "rgba(90,150,255,.32)"; ctx.shadowBlur = 32;
        ctx.drawImage(img, b.x, b.y, b.w, b.h);
        ctx.restore();
      }
      HZ.forEach((_, i) => {
        const age = t - pl[i]; if (age < 0 || age >= 1.8) return;
        const { bx, by, nx, ny } = stringPts(b, i);
        const dx = nx - bx, dy = ny - by, len = Math.hypot(dx, dy) || 1;
        const px = -dy / len, py = dx / len;
        const amp = Math.exp(-age * 2.8) * b.h * 0.014 * (1.3 - i * 0.1);
        const fade = Math.exp(-age * 2.1);
        ctx.save();
        ctx.beginPath();
        for (let k = 0; k <= 36; k++) {
          const u = k / 36, off = amp * Math.sin(Math.PI * u) * Math.sin(age * (38 + i * 7));
          const x = bx + dx * u + px * off, y = by + dy * u + py * off;
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.lineWidth = (2.8 - i * 0.25) * (0.7 + 0.5 * fade);
        ctx.strokeStyle = `rgba(180,224,255,${fade * 0.95})`;
        ctx.shadowColor = "rgba(156,203,255,1)"; ctx.shadowBlur = 16 * fade;
        ctx.stroke();
        // Pearl pluck bloom over the sound hole
        const rx = bx + dx * 0.28, ry = by + dy * 0.28;
        ctx.beginPath(); ctx.arc(rx, ry, b.w * (0.018 + age * 0.075), 0, 6.29);
        ctx.strokeStyle = `rgba(156,203,255,${fade * 0.65})`; ctx.lineWidth = 2; ctx.shadowBlur = 0; ctx.stroke();
        ctx.restore();
      });
      return pl.some(p => t - p < 1.8);
    }
    const hit = (i, sound) => { pl[i] = now(); if (sound) tapSound("pluck", [HZ[i]]); return [HZ[i]]; };
    function tapAt(x, y, w, h) {
      const b = fitBox(img, w, h, Math.min(w, h) * 0.05);
      let best = 0, bestD = 1e9;
      HZ.forEach((_, i) => {
        const { bx, by, nx, ny } = stringPts(b, i);
        const dx = nx - bx, dy = ny - by, u = Math.max(0, Math.min(1, ((x - bx) * dx + (y - by) * dy) / (dx * dx + dy * dy)));
        const d = Math.hypot(x - (bx + dx * u), y - (by + dy * u));
        if (d < bestD) { bestD = d; best = i; }
      });
      hit(best, true);
    }
    const song = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, null, "strum", null, null, null, null];
    let s = 0;
    const step = () => {
      const v = song[s++ % song.length];
      if (v === null) return null;
      if (v === "strum") {
        HZ.forEach((_, i) => setTimeout(() => { hit(i); if (cv.closest(".sound")) play(cv.closest(".live"), "pluck", [HZ[i]]); }, i * 38));
        return null;
      }
      return { kind: "pluck", hz: hit(v) };
    };
    return { draw, tapAt, step };
  }

  function dhol(cv) {
    const hits = { dum: -9, tak: -9 }, ripples = [];
    const img = loadInstImg("assets/img/inst-dhol.png", () => { const { ctx, w, h } = fit(cv); draw(ctx, w, h, now()); });
    function draw(ctx, w, h, t) {
      ctx.clearRect(0, 0, w, h);
      const b = fitBox(img, w, h, Math.min(w, h) * 0.11);
      const dumAge = t - hits.dum, takAge = t - hits.tak;
      const bounce = dumAge < 0.5 ? 1 + Math.exp(-dumAge * 10) * 0.032 * Math.sin(dumAge * 36) : 1;
      const shakeX = takAge < 0.35 ? Math.exp(-takAge * 12) * 3.5 * Math.sin(takAge * 58) : 0;
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      if (img.complete && img.naturalWidth) {
        ctx.save();
        ctx.translate(cx + shakeX, cy); ctx.scale(bounce, bounce);
        ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 10;
        ctx.drawImage(img, -b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      }
      const dumX = b.x + b.w * 0.74, dumY = b.y + b.h * 0.50;
      const takX = b.x + b.w * 0.16, takY = b.y + b.h * 0.50;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i], age = t - r.t; if (age > 0.95) { ripples.splice(i, 1); continue; }
        const fade = 1 - age / 0.95, isDum = r.k === "dum";
        const rx = isDum ? dumX : takX, ry = isDum ? dumY : takY;
        const radX = (isDum ? b.w * 0.16 : b.w * 0.06) + age * b.w * (isDum ? 0.22 : 0.14);
        const radY = (isDum ? b.h * 0.28 : b.h * 0.22) + age * b.h * (isDum ? 0.28 : 0.18);
        ctx.save();
        ctx.beginPath(); ctx.ellipse(rx, ry, radX, radY, 0, 0, 6.29);
        ctx.strokeStyle = isDum ? `rgba(245,195,120,${fade * 0.85})` : `rgba(156,203,255,${fade * 0.85})`;
        ctx.shadowColor = isDum ? "rgba(245,175,90,.9)" : "rgba(156,203,255,.9)";
        ctx.shadowBlur = 18 * fade; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.restore();
      }
      ctx.font = `700 ${Math.max(12, h * 0.052)}px Manrope, system-ui, sans-serif`; ctx.textAlign = "center";
      const light = getTheme() === "light", idle = light ? "rgba(12,17,27,.62)" : "rgba(246,247,251,.68)";
      ctx.fillStyle = dumAge < 0.4 ? (light ? "#B4641C" : "#ffd99b") : idle;
      ctx.fillText("Dum", dumX, h * 0.94);
      ctx.fillStyle = takAge < 0.4 ? (light ? "#2B6CB0" : "#9ccbff") : idle;
      ctx.fillText("Tak", takX, h * 0.94);
      return ripples.length > 0 || Math.min(dumAge, takAge) < 1.0;
    }
    const hit = (k, sound) => { hits[k] = now(); ripples.push({ k, t: hits[k] }); if (sound) tapSound(k); };
    const tapAt = (x, y, w) => hit(x < w * 0.42 ? "tak" : "dum", true);
    const beat = ["dum", null, "tak", "tak", "dum", "dum", "tak", null, "dum", null, "tak", "tak", "dum", "tak", "tak", "tak"];
    let s = 0;
    const step = () => { const k = beat[s++ % beat.length]; if (!k) return null; hit(k); return { kind: k }; };
    return { draw, tapAt, step };
  }

  function drum(cv) {
    // Real 11-tongue Aethéa steel tongue drum (tongues 1..11, normalized coords on inst-drum.png)
    const PETALS = [
      { id: 1,  u: 0.50, v: 0.80, hz: 261.63 },
      { id: 2,  u: 0.67, v: 0.77, hz: 293.66 },
      { id: 3,  u: 0.33, v: 0.77, hz: 329.63 },
      { id: 4,  u: 0.81, v: 0.64, hz: 392.00 },
      { id: 5,  u: 0.19, v: 0.64, hz: 440.00 },
      { id: 6,  u: 0.85, v: 0.46, hz: 523.25 },
      { id: 7,  u: 0.15, v: 0.46, hz: 587.33 },
      { id: 8,  u: 0.76, v: 0.27, hz: 659.25 },
      { id: 9,  u: 0.24, v: 0.27, hz: 783.99 },
      { id: 10, u: 0.61, v: 0.16, hz: 880.00 },
      { id: 11, u: 0.39, v: 0.16, hz: 1046.50 }
    ];
    const lit = PETALS.map(() => -9);
    const img = loadInstImg("assets/img/inst-drum.png", () => { const { ctx, w, h } = fit(cv); draw(ctx, w, h, now()); });
    function draw(ctx, w, h, t) {
      ctx.clearRect(0, 0, w, h);
      const b = fitBox(img, w, h, Math.min(w, h) * 0.05);
      if (img.complete && img.naturalWidth) {
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,.65)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 8;
        ctx.drawImage(img, b.x, b.y, b.w, b.h);
        ctx.restore();
      }
      PETALS.forEach((p, idx) => {
        const age = t - lit[idx]; if (age < 0 || age >= 1.4) return;
        const glow = Math.exp(-age * 2.8);
        const px = b.x + b.w * p.u, py = b.y + b.h * p.v;
        const rad = b.w * (0.065 + age * 0.09);
        ctx.save();
        const g = ctx.createRadialGradient(px, py, 0, px, py, b.w * 0.11);
        g.addColorStop(0, `rgba(156,203,255,${glow * 0.65})`);
        g.addColorStop(0.55, `rgba(184,167,248,${glow * 0.30})`);
        g.addColorStop(1, "rgba(156,203,255,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, b.w * 0.11, 0, 6.29); ctx.fill();
        ctx.beginPath(); ctx.arc(px, py, rad, 0, 6.29);
        ctx.strokeStyle = `rgba(156,203,255,${glow * 0.85})`; ctx.lineWidth = 2.2;
        ctx.shadowColor = "rgba(156,203,255,1)"; ctx.shadowBlur = 14 * glow; ctx.stroke();
        ctx.restore();
      });
      return lit.some(v => t - v < 1.4);
    }
    const hit = (idx, sound) => { lit[idx] = now(); const hz = [PETALS[idx].hz]; if (sound) tapSound("tongue", hz); return hz; };
    function tapAt(x, y, w, h) {
      const b = fitBox(img, w, h, Math.min(w, h) * 0.05);
      let best = 0, bestD = 1e9;
      PETALS.forEach((p, idx) => {
        const d = Math.hypot(x - (b.x + b.w * p.u), y - (b.y + b.h * p.v));
        if (d < bestD) { bestD = d; best = idx; }
      });
      hit(best, true);
    }
    const tune = [0, 1, 2, 3, 4, 5, 4, 3, 0, 2, 4, 6, 7, 8, 9, null, 7, 5, 3, 1, 0, null, null, null];
    let s = 0;
    const step = () => { const k = tune[s++ % tune.length]; if (k === null) return null; return { kind: "tongue", hz: hit(k) }; };
    return { draw, tapAt, step };
  }

  document.querySelectorAll(".inst").forEach(host => {
    const kind = host.dataset.anim, cv = host.querySelector("canvas");
    const inst = { guitar, dhol, drum }[kind](cv);
    let visible = false, running = false, userUntil = 0, timer = null;
    const loop = () => { const { ctx, w, h } = fit(cv); const busy = inst.draw(ctx, w, h, now()); if (visible && (busy || timer)) requestAnimationFrame(loop); else running = false; };
    const kick = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
    host.addEventListener("pointerdown", e => {
      if (e.target.closest(".hear")) return;
      stopAllSound("inst");
      const r = cv.getBoundingClientRect(); userUntil = now() + 3;
      inst.tapAt(e.clientX - r.left, e.clientY - r.top, r.width, r.height); kick();
    });
    const redraw = () => { const { ctx, w, h } = fit(cv); inst.draw(ctx, w, h, now()); };
    new ResizeObserver(redraw).observe(cv);
    addEventListener("aethea:theme", redraw);
    whenVisible(host, v => {
      visible = v;
      if (v && !reduceMotion && !timer) timer = setInterval(() => { if (now() < userUntil) return; const n = inst.step(); if (n) play(host, n.kind, n.hz); }, INST[kind].ms);
      if (!v && timer) { clearInterval(timer); timer = null; host.classList.remove("sound"); const hb = host.querySelector(".hear"); if (hb) hb.setAttribute("aria-pressed", "false"); }
      if (v) kick();
    });
  });

  // ---------- Sound for the live pictures (Web Audio, starts only after a tap) ----------
  const ARIA_HZ = [523.25, 493.88, 440.0, 392.0, 349.23, 329.63, 293.66, 261.63];
  const TONGUE_HZ = { 1: 261.63, 2: 293.66, 3: 329.63, 4: 392.0, 5: 440.0, 6: 523.25, 7: 587.33, 8: 659.25, 9: 783.99, 10: 880.0, 11: 1046.5 };
  const PAD_HZ = [[130.81, 164.81, 196.0], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66], [130.81, 164.81, 196.0]];
  const liveControllers = new WeakMap();
  function play(host, kind, hz) {
    if (!host.classList.contains("sound")) return;
    withAudio(ctx => window.AetheaSynth.play(ctx, bus, kind, ctx.currentTime + .02, hz));
  }
  function toggleLiveSound(host) {
    const b = host.querySelector(".hear");
    const on = !host.classList.contains("sound");
    stopAllSound("live");
    stopLiveSounds();
    if (on) {
      host.classList.add("sound");
      if (b) b.setAttribute("aria-pressed", "true");
      audio();
      const ctrl = liveControllers.get(host);
      if (ctrl) ctrl.onSoundStart();
    }
  }
  document.querySelectorAll(".live").forEach(host => {
    if (!(LIVE[host.dataset.anim] || INST[host.dataset.anim])) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "hear"; b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", "Play sound");
    b.innerHTML = '<span aria-hidden="true">♪</span>';
    b.addEventListener("click", e => { e.stopPropagation(); toggleLiveSound(host); });
    if (!host.classList.contains("inst")) host.addEventListener("click", () => toggleLiveSound(host));
    host.appendChild(b);
  });

  document.querySelectorAll(".live").forEach(host => {
    if (host.classList.contains("inst")) return;
    const tick = setupLive(host); if (!tick) return;
    const ms = LIVE[host.dataset.anim].ms; let timer = null;
    const startTimer = () => { if (!timer) timer = setInterval(tick, ms); };
    liveControllers.set(host, {
      onSoundStart() { tick(); startTimer(); }
    });
    whenVisible(host, v => {
      if (v && !reduceMotion) startTimer();
      if (!v && timer) { clearInterval(timer); timer = null; host.classList.remove("sound"); const hb = host.querySelector(".hear"); if (hb) hb.setAttribute("aria-pressed", "false"); }
    });
  });
})();
