// Prep&Go page: language switch and the free "Try it" section. Free content mirrors the app's
// EntitlementManager rules: group 1 of each category and the first 5 signs of each sign category.
import { LANGS, RTL, LANG_NAMES, STRINGS } from './strings.js';

/** App Store Connect "Apple ID" of Prep&Go. Empty until the app is live: links then read "Coming soon". */
const APPLE_ID = '';
const FREE_SIGNS = 5;
const $ = (id) => document.getElementById(id);

const state = { lang: pickLang(), cat: 'ABC', index: 0, picked: null, signCat: 0, data: null };

function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('prepgo.lang'); if (LANGS.includes(s)) return s; } catch { /* storage blocked: use default */ }
  return 'hy';
}

const t = (key) => STRINGS[state.lang][key] ?? STRINGS.en[key];
const num = (n) => Number(n).toLocaleString(state.lang === 'hy' ? 'ru' : state.lang === 'ar' ? 'ar-u-nu-latn' : state.lang);
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
/** Picks the plural form a word needs after `n` (Russian and Arabic change the noun). */
const plural = (word, n) => (typeof word === 'object' ? word[new Intl.PluralRules(state.lang).select(n)] ?? word.many ?? word.other : word);
const local = (o) => o[state.lang] || o.hy;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const lockIcon = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.classList.add('lock'); s.innerHTML = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'; return s; };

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

// ---- free section ----
function renderFacts() {
  const d = state.data;
  $('facts').replaceChildren(...[[d.total, 'fact.total'], [20, 'fact.groups'], [d.withImage, 'fact.images'], [d.signTotal, 'fact.signs']]
    .map(([v, k]) => el('li', {}, el('b', { textContent: num(v) }), el('span', { textContent: t(k) }))));
}

function renderGroups() {
  const d = state.data, counts = d.counts[state.cat];
  document.querySelectorAll('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
  $('groupList').replaceChildren(...d.groups.map((g, i) => {
    const count = `${num(counts[i])} ${plural(t('questions'), counts[i])}`;
    const b = el('button', { type: 'button', className: i === 0 ? 'group free' : 'group' },
      el('span', { className: 'n', textContent: num(i + 1) }),
      el('span', { className: 'g-text' }, el('b', { textContent: local(g) }), el('small', { textContent: count })),
      i === 0 ? el('span', { className: 'pill', textContent: t('free') }) : lockIcon());
    if (i === 0) b.setAttribute('aria-current', 'true');
    else { b.setAttribute('aria-label', `${t('group')} ${i + 1}. ${local(g)}. ${count}. ${t('locked')}`); b.onclick = () => openSheet(`${t('group')} ${num(i + 1)} · ${local(g)}`, fill(t('groupWhy'), { n: num(counts[i]) })); }
    return el('li', {}, b);
  }));
}

function renderQuestion() {
  const list = state.data.questions[state.cat], q = list[state.index];
  const tr = q.tr[state.lang] || q.tr.hy;
  $('qGroup').textContent = `${t('group')} ${num(1)} · ${state.cat}`;
  $('qOf').textContent = fill(t('qOf'), { a: num(q.n), b: num(list.length) });
  $('qImg').hidden = !q.img;
  if (q.img) { $('qImg').src = `free/q/${q.img}.webp`; $('qImg').alt = t('photo'); }
  $('qText').textContent = tr.t;
  $('qText').lang = q.tr[state.lang] ? state.lang : 'hy';
  $('qNote').hidden = !!q.tr[state.lang];
  $('qNote').textContent = t('noTranslation');
  const done = state.picked !== null;
  $('answers').replaceChildren(...tr.a.map((text, i) => {
    const st = !done ? '' : i === q.c ? 'ok' : i === state.picked ? 'bad' : '';
    const b = el('button', { type: 'button', className: `answer ${st}`, disabled: done },
      el('span', { className: 'mark', textContent: st === 'ok' ? '✓' : st === 'bad' ? '✕' : num(i + 1) }),
      el('span', { className: 'a-text', textContent: text }),
      el('span', { className: 'verdict', textContent: st === 'ok' ? t('correct') : st === 'bad' ? t('wrong') : '' }));
    b.onclick = () => { state.picked = i; renderQuestion(); };
    return b;
  }));
  $('prevBtn').disabled = state.index === 0;
}

function step(delta) {
  const len = state.data.questions[state.cat].length;
  state.index = (state.index + delta + len) % len; state.picked = null; renderQuestion();
  $('qText').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function renderSigns() {
  const cats = state.data.signCategories, c = cats[state.signCat];
  $('signCats').replaceChildren(...cats.map((cat, i) => {
    const b = el('button', { type: 'button', textContent: local(cat.title) });
    b.setAttribute('aria-pressed', String(i === state.signCat));
    b.onclick = () => { state.signCat = i; renderSigns(); };
    return b;
  }));
  const more = c.count - FREE_SIGNS;
  const tiles = c.signs.map((s) => el('li', { className: 'sign' },
    el('img', { src: `free/signs/${s.n}.webp`, alt: '', width: 88, height: 88, loading: 'lazy', decoding: 'async' }),
    el('small', { textContent: s.n, dir: 'ltr' }), el('b', { textContent: local(s.name) })));
  const lockBtn = el('button', { type: 'button', className: 'sign locked' }, lockIcon(),
    el('b', { textContent: fill(t('moreSigns'), { n: num(more), w: plural(t('signWord') ?? '', more) }) }), el('small', { textContent: t('inApp') }));
  lockBtn.onclick = () => openSheet(t('b.signs'), fill(t('signsWhy'), { n: num(state.data.signTotal) }));
  $('signGrid').replaceChildren(...tiles, el('li', {}, lockBtn));
}

function renderAppOnly() {
  $('appOnly').replaceChildren(...[['exam', 'exam.sub'], ['study', 'study.sub'], ['mistakes', 'mistakes.sub'], ['scan', 'scan.sub']].map(([h, sub]) => {
    const b = el('button', { type: 'button', className: 'only' }, lockIcon(), el('span', {}, el('b', { textContent: t(h) }), el('small', { textContent: t(sub) })));
    b.onclick = () => openSheet(t(h), t(sub));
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
  $('redeemNote').textContent = APPLE_ID ? t('redeem.note') : `${t('redeem.note')} ${t('redeem.soon')}`;
}

/** Offer codes are checked by Apple: the site only hands the code to Apple's redemption page. */
function redeem(e) {
  e.preventDefault();
  const code = $('redeemCode').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!code) { $('redeemNote').textContent = t('redeem.empty'); $('redeemCode').focus(); return; }
  if (!APPLE_ID) { $('redeemNote').textContent = t('redeem.soon'); return; }
  window.open(`https://apps.apple.com/redeem?ctx=offercodes&id=${APPLE_ID}&code=${encodeURIComponent(code)}`, '_blank', 'noopener');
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
  document.querySelectorAll('[data-cat]').forEach((b) => { b.onclick = () => { state.cat = b.dataset.cat; state.index = 0; state.picked = null; renderGroups(); renderQuestion(); }; });
  $('prevBtn').onclick = () => step(-1);
  $('nextBtn').onclick = () => step(1);
  $('redeemForm').onsubmit = redeem;
  $('sheetRedeem').onclick = () => { $('sheet').close(); setTimeout(() => $('redeemCode').focus(), 0); };
  $('sheet').onclick = (e) => { if (e.target === $('sheet')) $('sheet').close(); };
}

bind();
render();
fetch('free/free.json')
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
  .then((d) => { state.data = d; render(); })
  .catch(() => { $('try').querySelectorAll('.practice, #signs, .seg').forEach((n) => { n.hidden = true; }); });
