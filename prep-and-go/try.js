// Prep&Go page: language switch and the "Try it" section. Free content mirrors the app's EntitlementManager
// (group 1 of each category, first 5 signs per category); a web access code decrypts the whole bank (bank.bin)
// and opens what the app adds: every group, all signs, exam, read with answers, build a test, mistakes review, sign search.
import { LANGS, RTL, LANG_NAMES, STRINGS } from './strings.js';

/** App Store Connect "Apple ID" of Prep&Go. Empty until the app is live: links then read "Coming soon". */
const APPLE_ID = '';
const APP = 'prepgo';
const EXAM_SIZE = 20, EXAM_PASS = 18, FIXED_AFTER = 2, SEARCH_LIMIT = 60;
const MISTAKES_KEY = 'prepgo.mistakes';
const $ = (id) => document.getElementById(id);

const state = {
  lang: pickLang(), cat: 'ABC', group: 0, index: 0, picked: null, signCat: 0, showAnswers: false,
  data: null, full: null, unlock: null, run: null, picks: new Set(), query: ''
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
const bank = () => (state.full ?? state.data).questions;
const questions = () => bank()[groupId(state.cat, state.group)];
const signCategories = () => (state.full ?? state.data).signCategories;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Tags every question with its group id, so a mixed test or a mistake can name it. */
const tagGroups = (qs) => { Object.entries(qs).forEach(([g, list]) => list.forEach((q) => { q.g = g; })); };
const qKey = (q) => `${q.g}#${q.n}`;

// ---- mistakes: wrong answers stay until answered correctly twice in a row (as in the app) ----
function loadMistakes() { try { return JSON.parse(localStorage.getItem(MISTAKES_KEY) || '{}'); } catch { return {}; } }
function saveMistakes(m) { try { localStorage.setItem(MISTAKES_KEY, JSON.stringify(m)); } catch (err) { console.warn('prepgo: mistakes not saved', err); } }
function recordAnswer(q, correct) {
  const m = loadMistakes(), k = qKey(q);
  if (!correct) m[k] = 0;
  else if (k in m) { m[k] += 1; if (m[k] >= FIXED_AFTER) delete m[k]; }
  saveMistakes(m);
}
function mistakeQuestions() {
  const m = loadMistakes(), all = bank();
  return Object.keys(m).map((k) => { const [g, n] = k.split('#'); return all[g]?.find((q) => q.n === Number(n)); }).filter(Boolean);
}

// ---- static copy ----
function applyCopy() {
  const root = document.documentElement;
  root.lang = state.lang;
  root.dir = RTL.has(state.lang) ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
  document.querySelectorAll('[data-i18n-content]').forEach((n) => n.setAttribute('content', t(n.dataset.i18nContent)));
  document.querySelectorAll('[data-i18n-aria]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.i18nAria)));
  document.querySelectorAll('[data-i18n-placeholder]').forEach((n) => n.setAttribute('placeholder', t(n.dataset.i18nPlaceholder)));
  $('langs').replaceChildren(...LANGS.map((l) => el('button', { lang: l, textContent: LANG_NAMES[l], type: 'button', onclick: () => setLang(l) })));
  $('langs').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.lang === state.lang)));
}

function setLang(l) {
  state.lang = l;
  try { localStorage.setItem('prepgo.lang', l); } catch { /* storage blocked: choice lasts for this visit */ }
  const url = new URL(location.href); url.searchParams.set('lang', l); history.replaceState(null, '', url);
  render();
}

// ---- content ----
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
    const open = isOpen(i), current = !state.run && i === state.group;
    const b = el('button', { type: 'button', className: `group${current ? ' current' : ''}` },
      el('span', { className: 'n', textContent: num(i + 1) }),
      el('span', { className: 'g-text' }, el('b', { textContent: local(g) }), el('small', { textContent: count })),
      open ? (i === 0 && !state.full ? el('span', { className: 'pill', textContent: t('free') }) : '') : lockIcon());
    if (current) b.setAttribute('aria-current', 'true');
    if (!open) b.setAttribute('aria-label', `${t('group')} ${i + 1}. ${local(g)}. ${count}. ${t('locked')}`);
    b.onclick = open ? () => { state.run = null; state.group = i; state.index = 0; state.picked = null; $('nextBtn').hidden = false; renderGroups(); renderQuestion(); }
      : () => openSheet(`${t('group')} ${num(i + 1)} · ${local(g)}`, fill(t('groupWhy'), { n: num(counts[i]) }));
    if (!state.full) return el('li', {}, b);
    const pick = el('input', { type: 'checkbox', checked: state.picks.has(i) });
    pick.setAttribute('aria-label', `${t('build.pick')}: ${t('group')} ${i + 1}`);
    pick.onchange = () => { if (pick.checked) state.picks.add(i); else state.picks.delete(i); renderBuild(); };
    return el('li', { className: 'group-row' }, pick, b);
  }));
  renderBuild();
}

function renderBuild() {
  $('buildBar').hidden = !state.full;
  if (!state.full) return;
  $('buildSelected').textContent = fill(t('build.selected'), { n: num(state.picks.size) });
  $('buildStart').disabled = state.picks.size === 0;
}

function renderQuestion() {
  const run = state.run;
  if (run && run.i >= run.list.length) return renderResult();
  const list = run ? run.list : questions(), q = list[run ? run.i : state.index];
  const tr = q.tr[state.lang] || q.tr.hy;
  const title = run ? t(run.kind === 'exam' ? 'exam' : run.kind === 'mistakes' ? 'mistakes' : 'build.h') : `${t('group')} ${num(state.group + 1)}`;
  $('qGroup').textContent = run && run.kind !== 'exam' ? `${title} · ${q.g}` : `${title} · ${state.cat}`;
  $('qOf').textContent = fill(t('qOf'), { a: num(run ? run.i + 1 : q.n), b: num(list.length) });
  $('qImg').hidden = !q.img;
  if (q.img) { $('qImg').src = `q/${q.img}.webp`; $('qImg').alt = t('photo'); }
  $('qText').textContent = tr.t;
  $('qText').lang = q.tr[state.lang] ? state.lang : 'hy';
  $('qText').className = '';
  $('qNote').hidden = !!q.tr[state.lang];
  $('qNote').textContent = t('noTranslation');
  $('answersToggle').hidden = !state.full || !!run;
  $('showAnswers').checked = state.showAnswers;
  const reveal = state.picked !== null || (state.showAnswers && !run);
  $('answers').hidden = false;
  $('answers').replaceChildren(...tr.a.map((text, i) => {
    const st = !reveal ? '' : i === q.c ? 'ok' : i === state.picked ? 'bad' : '';
    const b = el('button', { type: 'button', className: `answer ${st}`, disabled: state.picked !== null },
      el('span', { className: 'mark', textContent: st === 'ok' ? '✓' : st === 'bad' ? '✕' : num(i + 1) }),
      el('span', { className: 'a-text', textContent: text }),
      el('span', { className: 'verdict', textContent: st === 'ok' ? t('correct') : st === 'bad' ? t('wrong') : '' }));
    b.onclick = () => {
      state.picked = i;
      if (run && i === q.c) run.score += 1;
      recordAnswer(q, i === q.c);
      renderQuestion(); renderAppOnly();
    };
    return b;
  }));
  $('prevBtn').hidden = !!run;
  $('prevBtn').disabled = state.index === 0;
  $('prevBtn').textContent = t('prev');
  $('nextBtn').textContent = t('next');
  $('nextBtn').disabled = !!run && state.picked === null;
}

function renderResult() {
  const { kind, score, list } = state.run, passed = score >= EXAM_PASS;
  $('qGroup').textContent = t(kind === 'exam' ? 'exam' : kind === 'mistakes' ? 'mistakes' : 'build.h');
  $('qOf').textContent = '';
  $('qImg').hidden = true; $('qNote').hidden = true; $('answers').hidden = true; $('answersToggle').hidden = true;
  if (!list.length) { $('qText').textContent = t('mistakes.none'); $('qText').className = 'result info'; }
  else if (kind === 'exam') { $('qText').textContent = fill(t(passed ? 'exam.pass' : 'exam.fail'), { a: num(score), b: num(list.length) }); $('qText').className = `result ${passed ? 'ok' : 'bad'}`; }
  else {
    const left = kind === 'mistakes' ? ` ${fill(t('mistakes.toFix'), { n: num(Object.keys(loadMistakes()).length) })}. ${t('mistakes.rule')}` : '';
    $('qText').textContent = fill(t('result.score'), { a: num(score), b: num(list.length) }) + left;
    $('qText').className = 'result info';
  }
  $('prevBtn').hidden = false; $('prevBtn').disabled = false; $('prevBtn').textContent = t('exam.back');
  $('nextBtn').hidden = !list.length; $('nextBtn').disabled = false; $('nextBtn').textContent = t(kind === 'exam' ? 'exam.again' : 'build.start');
}

/** Starts a run: an exam (20 random of the category), a built test (chosen groups), or the mistakes list. */
function startRun(kind) {
  let list;
  if (kind === 'exam') list = shuffle(Object.entries(bank()).filter(([g]) => g.startsWith(`${state.cat}-`)).flatMap(([, qs]) => qs)).slice(0, EXAM_SIZE);
  else if (kind === 'mistakes') list = shuffle(mistakeQuestions());
  else {
    const size = Number($('buildCount').value);
    list = shuffle([...state.picks].flatMap((g) => bank()[groupId(state.cat, g)]));
    if (size) list = list.slice(0, size);
  }
  state.run = { kind, list, i: 0, score: 0 }; state.picked = null;
  $('nextBtn').hidden = false;
  selectTab('practice'); renderGroups(); renderQuestion();
  $('qGroup').scrollIntoView({ block: 'start', behavior: 'smooth' });
}

function step(delta) {
  const run = state.run;
  if (run && run.i >= run.list.length) { // result screen: start again / back to practice
    if (delta > 0) return startRun(run.kind);
    state.run = null; state.picked = null; $('nextBtn').hidden = false; renderGroups(); renderQuestion(); return;
  }
  if (run) run.i += 1;
  else { const len = questions().length; state.index = (state.index + delta + len) % len; }
  state.picked = null; renderQuestion();
  $('qText').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function signTile(s) {
  return el('li', { className: 'sign' },
    el('img', { src: `signs/${s.n}.webp`, alt: '', width: 88, height: 88, loading: 'lazy', decoding: 'async' }),
    el('small', { textContent: s.n, dir: 'ltr' }), el('b', { textContent: local(s.name) }));
}

function renderSigns() {
  const cats = signCategories(), c = cats[state.signCat];
  $('findBox').hidden = !state.full;
  $('signCats').replaceChildren(...cats.map((cat, i) => {
    const b = el('button', { type: 'button', textContent: local(cat.title) });
    b.setAttribute('aria-pressed', String(i === state.signCat && !state.query));
    b.onclick = () => { state.signCat = i; state.query = ''; $('signSearch').value = ''; renderSigns(); };
    return b;
  }));
  const query = state.full ? state.query.trim().toLowerCase() : '';
  if (query) {
    const hits = cats.flatMap((cat) => cat.signs).filter((s) => s.n.startsWith(query) || Object.values(s.name).some((n) => n && n.toLowerCase().includes(query)));
    $('signGrid').replaceChildren(...(hits.length ? hits.slice(0, SEARCH_LIMIT).map(signTile) : [el('li', { className: 'muted', textContent: t('find.none') })]));
    return;
  }
  const tiles = c.signs.map(signTile);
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
  $('toolsTitle').textContent = t(state.full ? 'tools.h' : 'onlyApp');
  const toFix = Object.keys(loadMistakes()).length;
  const cards = state.full ? [
    [t('exam'), t('exam.sub'), () => startRun('exam')],
    [t('study'), t('study.sub'), () => { state.run = null; state.showAnswers = true; $('nextBtn').hidden = false; selectTab('practice'); renderGroups(); renderQuestion(); $('answersToggle').scrollIntoView({ block: 'center', behavior: 'smooth' }); }],
    [t('mistakes'), fill(t('mistakes.toFix'), { n: num(toFix) }), () => startRun('mistakes')],
    [t('find.h'), `${t('find.sub')}. ${t('find.scan')}`, () => { selectTab('signs'); $('signSearch').focus(); }]
  ] : [[t('exam'), t('exam.sub')], [t('study'), t('study.sub')], [t('mistakes'), t('mistakes.sub')], [t('scan'), t('scan.sub')]];
  $('appOnly').replaceChildren(...cards.map(([title, sub, action]) => {
    const b = el('button', { type: 'button', className: 'only' }, action ? '' : lockIcon(), el('span', {}, el('b', { textContent: title }), el('small', { textContent: sub })));
    b.onclick = action ?? (() => openSheet(title, sub));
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
  const full = await openBank(unlock.key);
  tagGroups(full.questions);
  state.full = full;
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
  Object.assign(state, { full: null, unlock: null, run: null, showAnswers: false, group: 0, index: 0, picked: null, query: '' });
  state.picks.clear();
  $('signSearch').value = '';
  $('nextBtn').hidden = false;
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
  document.querySelectorAll('[data-cat]').forEach((b) => { b.onclick = () => { Object.assign(state, { cat: b.dataset.cat, group: 0, index: 0, picked: null, run: null }); state.picks.clear(); $('nextBtn').hidden = false; renderGroups(); renderQuestion(); }; });
  $('prevBtn').onclick = () => step(-1);
  $('nextBtn').onclick = () => step(1);
  $('showAnswers').onchange = (e) => { state.showAnswers = e.target.checked; renderQuestion(); };
  $('buildAll').onclick = () => { state.data.groups.forEach((_, i) => state.picks.add(i)); renderGroups(); };
  $('buildNone').onclick = () => { state.picks.clear(); renderGroups(); };
  $('buildStart').onclick = () => startRun('build');
  $('signSearch').oninput = (e) => { state.query = e.target.value; renderSigns(); };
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
    tagGroups(state.data.questions);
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
