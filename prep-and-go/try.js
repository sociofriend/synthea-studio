// Prep&Go page: language switch and the "Try it" section. Free content mirrors the app's EntitlementManager
// (group 1 of each category, first 5 signs per category); a web access code decrypts the whole bank (bank.bin).
import { LANGS, RTL, LANG_NAMES, STRINGS } from './strings.js';

/** App Store Connect "Apple ID" of Prep&Go. Empty until the app is live: links then read "Coming soon". */
const APPLE_ID = '';
const APP = 'prepgo';
const EXAM_SIZE = 20, EXAM_PASS = 18;
const $ = (id) => document.getElementById(id);

const state = {
  lang: pickLang(), cat: 'ABC', group: 0, index: 0, picked: null, signCat: 0, showAnswers: false,
  data: null, full: null, unlock: null, exam: null
};
let unlockModule = null;

function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('prepgo.lang'); if (LANGS.includes(s)) return s; } catch { /* storage blocked: use default */ }
  return 'hy';
}

const t = (key) => STRINGS[state.lang][key] ?? STRINGS.en[key];
const num = (n) => Number(n).toLocaleString(state.lang === 'hy' ? 'ru' : state.lang === 'ar' ? 'ar-u-nu-latn' : state.lang);
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(state.lang === 'ar' ? 'ar-u-nu-latn' : state.lang, { dateStyle: 'long' });
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
/** Picks the plural form a word needs after `n` (Russian and Arabic change the noun). */
const plural = (word, n) => (typeof word === 'object' ? word[new Intl.PluralRules(state.lang).select(n)] ?? word.many ?? word.other : word);
const local = (o) => o[state.lang] || o.hy;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const lockIcon = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.classList.add('lock'); s.innerHTML = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'; return s; };
const groupId = (cat, g) => `${cat}-${String(g + 1).padStart(2, '0')}`;
const isOpen = (g) => g === 0 || !!state.full;
const questions = () => (state.full ?? state.data).questions[groupId(state.cat, state.group)];
const signCategories = () => (state.full ?? state.data).signCategories;

// ---- static copy ----
function applyCopy() {
  const root = document.documentElement;
  root.lang = state.lang;
  root.dir = RTL.has(state.lang) ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
  document.querySelectorAll('[data-i18n-content]').forEach((n) => n.setAttribute('content', t(n.dataset.i18nContent)));
  document.querySelectorAll('[data-i18n-aria]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.i18nAria)));
  $('langs').replaceChildren(...LANGS.map((l) => el('button', { lang: l, textContent: LANG_NAMES[l], type: 'button', onclick: () => setLang(l) })));
  $('langs').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.lang === state.lang)));
}

function setLang(l) {
  state.lang = l;
  try { localStorage.setItem('prepgo.lang', l); } catch { /* storage blocked: choice lasts for this visit */ }
  const url = new URL(location.href); url.searchParams.set('lang', l); history.replaceState(null, '', url);
  render();
}

// ---- free (or unlocked) content ----
function renderFacts() {
  const d = state.data;
  $('facts').replaceChildren(...[[d.total, 'fact.total'], ['10 + 10', 'fact.groups'], [d.withImage, 'fact.images'], [d.signTotal, 'fact.signs']]
    .map(([v, k]) => el('li', {}, el('b', { textContent: typeof v === 'number' ? num(v) : v, dir: 'ltr' }), el('span', { textContent: t(k) }))));
  $('unlockBar').hidden = !state.full;
  if (state.full) $('unlockText').textContent = fill(t('unlocked'), { date: day(state.unlock.expiresOn) });
}

function renderGroups() {
  const d = state.data, counts = d.counts[state.cat];
  document.querySelectorAll('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
  $('groupList').replaceChildren(...d.groups.map((g, i) => {
    const count = `${num(counts[i])} ${plural(t('questions'), counts[i])}`;
    const open = isOpen(i), current = !state.exam && i === state.group;
    const b = el('button', { type: 'button', className: `group${current ? ' current' : ''}` },
      el('span', { className: 'n', textContent: num(i + 1) }),
      el('span', { className: 'g-text' }, el('b', { textContent: local(g) }), el('small', { textContent: count })),
      open ? (i === 0 && !state.full ? el('span', { className: 'pill', textContent: t('free') }) : '') : lockIcon());
    if (current) b.setAttribute('aria-current', 'true');
    if (!open) b.setAttribute('aria-label', `${t('group')} ${i + 1}. ${local(g)}. ${count}. ${t('locked')}`);
    b.onclick = open ? () => { state.exam = null; state.group = i; state.index = 0; state.picked = null; renderGroups(); renderQuestion(); }
      : () => openSheet(`${t('group')} ${num(i + 1)} · ${local(g)}`, fill(t('groupWhy'), { n: num(counts[i]) }));
    return el('li', {}, b);
  }));
}

function renderQuestion() {
  const exam = state.exam;
  if (exam && exam.i >= exam.list.length) return renderExamResult();
  const list = exam ? exam.list : questions(), q = list[exam ? exam.i : state.index];
  const tr = q.tr[state.lang] || q.tr.hy;
  $('qGroup').textContent = exam ? `${t('exam')} · ${state.cat}` : `${t('group')} ${num(state.group + 1)} · ${state.cat}`;
  $('qOf').textContent = fill(t('qOf'), { a: num(exam ? exam.i + 1 : q.n), b: num(list.length) });
  $('qImg').hidden = !q.img;
  if (q.img) { $('qImg').src = `q/${q.img}.webp`; $('qImg').alt = t('photo'); }
  $('qText').textContent = tr.t;
  $('qText').lang = q.tr[state.lang] ? state.lang : 'hy';
  $('qText').className = '';
  $('qNote').hidden = !!q.tr[state.lang];
  $('qNote').textContent = t('noTranslation');
  $('answersToggle').hidden = !state.full || !!exam;
  $('showAnswers').checked = state.showAnswers;
  const reveal = state.picked !== null || (state.showAnswers && !exam);
  $('answers').hidden = false;
  $('answers').replaceChildren(...tr.a.map((text, i) => {
    const st = !reveal ? '' : i === q.c ? 'ok' : i === state.picked ? 'bad' : '';
    const b = el('button', { type: 'button', className: `answer ${st}`, disabled: state.picked !== null },
      el('span', { className: 'mark', textContent: st === 'ok' ? '✓' : st === 'bad' ? '✕' : num(i + 1) }),
      el('span', { className: 'a-text', textContent: text }),
      el('span', { className: 'verdict', textContent: st === 'ok' ? t('correct') : st === 'bad' ? t('wrong') : '' }));
    b.onclick = () => { state.picked = i; if (exam && i === q.c) exam.score += 1; renderQuestion(); };
    return b;
  }));
  $('prevBtn').hidden = !!exam;
  $('prevBtn').disabled = state.index === 0;
  $('nextBtn').textContent = t('next');
  $('nextBtn').disabled = !!exam && state.picked === null;
}

function renderExamResult() {
  const { score, list } = state.exam, passed = score >= EXAM_PASS;
  $('qGroup').textContent = `${t('exam')} · ${state.cat}`;
  $('qOf').textContent = '';
  $('qImg').hidden = true; $('qNote').hidden = true; $('answers').hidden = true; $('answersToggle').hidden = true;
  $('qText').textContent = fill(t(passed ? 'exam.pass' : 'exam.fail'), { a: num(score), b: num(list.length) });
  $('qText').className = `result ${passed ? 'ok' : 'bad'}`;
  $('prevBtn').hidden = false; $('prevBtn').disabled = false; $('prevBtn').textContent = t('exam.back');
  $('nextBtn').disabled = false; $('nextBtn').textContent = t('exam.again');
}

function startExam() {
  const pool = Object.entries(state.full.questions).filter(([id]) => id.startsWith(`${state.cat}-`)).flatMap(([, qs]) => qs);
  const list = [];
  while (list.length < EXAM_SIZE) { const q = pool[Math.floor(Math.random() * pool.length)]; if (!list.includes(q)) list.push(q); }
  state.exam = { list, i: 0, score: 0 }; state.picked = null;
  selectTab('practice'); renderGroups(); renderQuestion();
  $('qText').scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function step(delta) {
  const exam = state.exam;
  if (exam && exam.i >= exam.list.length) { // result screen: "New exam" / "Back to practice"
    if (delta > 0) return startExam();
    state.exam = null; $('prevBtn').textContent = t('prev'); state.picked = null; renderGroups(); renderQuestion(); return;
  }
  if (exam) exam.i += 1;
  else { const len = questions().length; state.index = (state.index + delta + len) % len; }
  state.picked = null; renderQuestion();
  $('qText').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function renderSigns() {
  const cats = signCategories(), c = cats[state.signCat];
  $('signCats').replaceChildren(...cats.map((cat, i) => {
    const b = el('button', { type: 'button', textContent: local(cat.title) });
    b.setAttribute('aria-pressed', String(i === state.signCat));
    b.onclick = () => { state.signCat = i; renderSigns(); };
    return b;
  }));
  const tiles = c.signs.map((s) => el('li', { className: 'sign' },
    el('img', { src: `signs/${s.n}.webp`, alt: '', width: 88, height: 88, loading: 'lazy', decoding: 'async' }),
    el('small', { textContent: s.n, dir: 'ltr' }), el('b', { textContent: local(s.name) })));
  const more = c.count - c.signs.length;
  if (more > 0) {
    const lockBtn = el('button', { type: 'button', className: 'sign locked' }, lockIcon(),
      el('b', { textContent: fill(t('moreSigns'), { n: num(more), w: plural(t('signWord') ?? '', more) }) }), el('small', { textContent: t('inApp') }));
    lockBtn.onclick = () => openSheet(t('b.signs'), fill(t('signsWhy'), { n: num(state.data.signTotal) }));
    tiles.push(el('li', {}, lockBtn));
  }
  $('signGrid').replaceChildren(...tiles);
}

function renderAppOnly() {
  const actions = state.full ? { exam: startExam, study: () => { state.showAnswers = true; selectTab('practice'); renderQuestion(); $('answersToggle').scrollIntoView({ block: 'center', behavior: 'smooth' }); } } : {};
  $('appOnly').replaceChildren(...[['exam', 'exam.sub'], ['study', 'study.sub'], ['mistakes', 'mistakes.sub'], ['scan', 'scan.sub']].map(([h, sub]) => {
    const b = el('button', { type: 'button', className: 'only' }, actions[h] ? '' : lockIcon(), el('span', {}, el('b', { textContent: t(h) }), el('small', { textContent: t(sub) })));
    b.onclick = actions[h] ?? (() => openSheet(t(h), t(sub)));
    return b;
  }));
}

// ---- "Continue in the app" ----
function openSheet(what, why) {
  $('sheetWhat').textContent = what;
  $('sheetWhy').textContent = why;
  $('sheet').showModal();
}

function renderStore() {
  const link = $('storeLink');
  $('storeTop').textContent = APPLE_ID ? t('dl') : t('soon');
  if (APPLE_ID) { link.href = `https://apps.apple.com/app/id${APPLE_ID}`; link.removeAttribute('aria-disabled'); }
  else { link.removeAttribute('href'); link.setAttribute('aria-disabled', 'true'); }
}

// ---- codes: a web access code unlocks this page; anything else may be an App Store offer code ----
async function openBank(keyB64) {
  const raw = Uint8Array.from(atob(keyB64), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const res = await fetch('bank.bin');
  if (!res.ok) throw new Error(`bank.bin ${res.status}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  const zipped = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
  return JSON.parse(await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}

async function applyUnlock(unlock) {
  state.full = await openBank(unlock.key);
  state.unlock = unlock;
}

const note = (text) => { $('redeemNote').textContent = text; };

async function submitCode(e) {
  e.preventDefault();
  const code = $('redeemCode').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  $('appleRedeem').hidden = true;
  if (!code) { note(t('redeem.empty')); $('redeemCode').focus(); return; }
  $('codeBtn').disabled = true;
  const r = unlockModule ? await unlockModule.redeem(APP, code) : { ok: false, status: 'network' };
  $('codeBtn').disabled = false;
  if (r.ok && r.key) {
    try { await applyUnlock(r); } catch (err) { console.error('prepgo: bank did not open', err); note(t('code.net')); return; }
    note(fill(t('code.ok'), { date: day(r.expiresOn) })); render(); return;
  }
  if (r.ok) { console.error('prepgo: code accepted without a content key'); note(t('code.net')); return; }
  if (r.status === 'rate') return note(t('code.rate'));
  if (r.status === 'network') return note(t('code.net'));
  note(t('code.bad')); // Apple checks offer codes itself
  if (APPLE_ID) { $('appleRedeem').href = `https://apps.apple.com/redeem?ctx=offercodes&id=${APPLE_ID}&code=${encodeURIComponent(code)}`; $('appleRedeem').hidden = false; }
}

function lockPage() {
  unlockModule?.lock(APP);
  state.full = null; state.unlock = null; state.exam = null; state.showAnswers = false; state.group = 0; state.index = 0; state.picked = null;
  note(''); render();
}

function selectTab(name) {
  const practice = name === 'practice';
  $('practice').hidden = !practice; $('signs').hidden = practice;
  [['tabPractice', practice], ['tabSigns', !practice]].forEach(([id, on]) => { $(id).setAttribute('aria-selected', String(on)); $(id).tabIndex = on ? 0 : -1; });
}

function render() {
  applyCopy();
  renderStore();
  if (!state.data) return;
  renderFacts(); renderGroups(); renderQuestion(); renderSigns(); renderAppOnly();
}

function bind() {
  $('tabPractice').onclick = () => selectTab('practice');
  $('tabSigns').onclick = () => selectTab('signs');
  document.querySelector('[role=tablist]').onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const next = $('tabPractice').getAttribute('aria-selected') === 'true' ? 'Signs' : 'Practice';
    selectTab(next.toLowerCase()); $(`tab${next}`).focus();
  };
  document.querySelectorAll('[data-cat]').forEach((b) => { b.onclick = () => { state.cat = b.dataset.cat; state.group = 0; state.index = 0; state.picked = null; state.exam = null; renderGroups(); renderQuestion(); }; });
  $('prevBtn').onclick = () => step(-1);
  $('nextBtn').onclick = () => step(1);
  $('showAnswers').onchange = (e) => { state.showAnswers = e.target.checked; renderQuestion(); };
  $('redeemForm').onsubmit = submitCode;
  $('lockBtn').onclick = lockPage;
  $('sheetRedeem').onclick = () => { $('sheet').close(); setTimeout(() => $('redeemCode').focus(), 0); };
  $('sheet').onclick = (e) => { if (e.target === $('sheet')) $('sheet').close(); };
}

async function start() {
  bind();
  render();
  try {
    unlockModule = await import('/js/unlock.js');
  } catch (err) { console.warn('prepgo: web access codes unavailable', err); }
  try {
    const r = await fetch('free.json');
    if (!r.ok) throw new Error(`free.json ${r.status}`);
    state.data = await r.json();
  } catch (err) {
    console.error('prepgo: free content did not load', err);
    $('try').querySelectorAll('.practice, #signs, .seg').forEach((n) => { n.hidden = true; });
    return;
  }
  const saved = unlockModule?.unlocked(APP);
  if (saved?.key) {
    try { await applyUnlock(saved); } catch (err) { console.warn('prepgo: saved unlock no longer opens the bank', err); unlockModule.lock(APP); }
  }
  render();
}

start();
