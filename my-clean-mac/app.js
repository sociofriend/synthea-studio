// Interactive controller for My Clean Mac: EN/RU/HY localization, appearance toggle, and Connections Galaxy preview.
import { STRINGS } from './strings.js';

const NODES = [
  { id: 'xcode', kind: 'app', gb: 13.8, x: 96, y: 74, r: 21 },
  { id: 'android', kind: 'app', gb: 4.9, x: 86, y: 274, r: 19 },
  { id: 'docker', kind: 'app', gb: 2.1, x: 584, y: 74, r: 19 },
  { id: 'ollama', kind: 'app', gb: 1.4, x: 582, y: 280, r: 19 },
  { id: 'safari', kind: 'app', gb: 1.8, x: 340, y: 46, r: 17 },
  { id: 'derived', kind: 'safe', gb: 14.2, x: 242, y: 122, r: 24 },
  { id: 'simulators', kind: 'caution', gb: 22.8, x: 214, y: 226, r: 27 },
  { id: 'gradle', kind: 'safe', gb: 6.4, x: 340, y: 312, r: 19 },
  { id: 'containers', kind: 'safe', gb: 11.5, x: 466, y: 134, r: 22 },
  { id: 'aimodels', kind: 'caution', gb: 18.6, x: 446, y: 246, r: 25 },
  { id: 'webcache', kind: 'safe', gb: 3.1, x: 346, y: 178, r: 16 }
];

const EDGES = [
  ['xcode', 'derived'], ['xcode', 'simulators'], ['xcode', 'webcache'],
  ['android', 'gradle'], ['android', 'simulators'],
  ['docker', 'containers'], ['docker', 'gradle'],
  ['ollama', 'aimodels'], ['ollama', 'containers'],
  ['safari', 'webcache'], ['derived', 'webcache']
];

const LANGS = ['en', 'ru', 'hy'];
let lang = detectLang();
let selectedId = 'derived';
const cleaned = new Set();

function detectLang() {
  const param = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(param)) return param;
  try {
    const saved = localStorage.getItem('mycleanmac.lang');
    if (LANGS.includes(saved)) return saved;
  } catch {}
  const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return LANGS.includes(nav) ? nav : 'en';
}

function getValue(obj, path) {
  return path.split('.').reduce((acc, k) => (acc ? acc[k] : undefined), obj);
}

function applyLang(next) {
  lang = LANGS.includes(next) ? next : 'en';
  document.documentElement.lang = lang;
  try { localStorage.setItem('mycleanmac.lang', lang); } catch {}
  const dict = STRINGS[lang];
  document.title = dict.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', dict.desc);

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const val = getValue(dict, el.dataset.i18n);
    if (typeof val === 'string') el.textContent = val;
  });

  ['freeList', 'proList'].forEach(listKey => {
    const ul = document.getElementById(listKey);
    if (!ul) return;
    ul.innerHTML = '';
    for (const item of dict.pricing[listKey]) {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    }
  });

  document.querySelectorAll('#langs button').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  });

  renderGalaxy();
  renderInspector();
}

function nodeColor(kind) {
  if (kind === 'safe') return '#34D399';
  if (kind === 'caution') return '#FBBF24';
  return '#38BDF8';
}

function connectedIds(id) {
  const set = new Set([id]);
  for (const [a, b] of EDGES) {
    if (a === id) set.add(b);
    if (b === id) set.add(a);
  }
  return set;
}

function renderGalaxy() {
  const svg = document.getElementById('galaxySvg');
  if (!svg) return;
  const dict = STRINGS[lang];
  const active = connectedIds(selectedId);
  const NS = 'http://www.w3.org/2000/svg';
  svg.innerHTML = '';

  const edgesG = document.createElementNS(NS, 'g');
  for (const [aId, bId] of EDGES) {
    const a = NODES.find(n => n.id === aId);
    const b = NODES.find(n => n.id === bId);
    const line = document.createElementNS(NS, 'line');
    line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
    line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
    const isHit = aId === selectedId || bId === selectedId;
    line.setAttribute('class', isHit ? 'g-edge is-active' : 'g-edge');
    edgesG.appendChild(line);
  }
  svg.appendChild(edgesG);

  const nodesG = document.createElementNS(NS, 'g');
  for (const n of NODES) {
    const g = document.createElementNS(NS, 'g');
    const isSelected = n.id === selectedId;
    const isCleaned = cleaned.has(n.id);
    g.setAttribute('class', `g-node${isSelected ? ' is-selected' : ''}${isCleaned ? ' is-cleaned' : ''}`);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `${dict.nodes[n.id].name}, ${n.gb.toFixed(1)} GB`);

    const color = nodeColor(n.kind);
    const halo = document.createElementNS(NS, 'circle');
    halo.setAttribute('cx', n.x); halo.setAttribute('cy', n.y);
    halo.setAttribute('r', n.r + (isSelected ? 8 : 4));
    halo.setAttribute('fill', color);
    halo.setAttribute('fill-opacity', isSelected ? '0.24' : '0.10');
    g.appendChild(halo);

    const core = document.createElementNS(NS, 'circle');
    core.setAttribute('cx', n.x); core.setAttribute('cy', n.y);
    core.setAttribute('r', n.r);
    core.setAttribute('fill', '#0F1B2B');
    core.setAttribute('stroke', color);
    core.setAttribute('stroke-width', isSelected ? '2.5' : active.has(n.id) ? '1.8' : '1.1');
    g.appendChild(core);

    const label = document.createElementNS(NS, 'text');
    label.setAttribute('x', n.x); label.setAttribute('y', n.y + n.r + 15);
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('class', 'g-label');
    label.textContent = dict.nodes[n.id].name;
    g.appendChild(label);

    const size = document.createElementNS(NS, 'text');
    size.setAttribute('x', n.x); size.setAttribute('y', n.y + 4);
    size.setAttribute('text-anchor', 'middle');
    size.setAttribute('class', 'g-size');
    size.textContent = `${n.gb.toFixed(1)}G`;
    g.appendChild(size);

    const select = () => { selectedId = n.id; renderGalaxy(); renderInspector(); };
    g.addEventListener('click', select);
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); }
    });
    nodesG.appendChild(g);
  }
  svg.appendChild(nodesG);
}

function renderInspector() {
  const dict = STRINGS[lang];
  const node = NODES.find(n => n.id === selectedId);
  const tag = document.getElementById('inspectorTag');
  const title = document.getElementById('inspectorTitle');
  const size = document.getElementById('inspectorSize');
  const desc = document.getElementById('inspectorDesc');
  const deps = document.getElementById('inspectorDeps');
  const holdingTotal = document.getElementById('holdingTotal');
  const tidyNote = document.getElementById('tidyNote');
  const restoreBtn = document.getElementById('restoreBtn');

  tag.className = `inspector__tag inspector__tag--${node.kind}`;
  tag.textContent = node.kind === 'safe' ? dict.preview.safeTag
    : node.kind === 'caution' ? dict.preview.cautionTag : dict.preview.appTag;
  title.textContent = dict.nodes[node.id].name;
  size.textContent = `${node.gb.toFixed(1)} GB`;
  desc.textContent = cleaned.has(node.id) ? dict.preview.cleanedNote : dict.nodes[node.id].desc;

  deps.innerHTML = '';
  for (const id of connectedIds(node.id)) {
    if (id === node.id) continue;
    const li = document.createElement('li');
    li.textContent = dict.nodes[id].name;
    deps.appendChild(li);
  }

  const freed = [...cleaned].reduce((sum, id) => sum + NODES.find(n => n.id === id).gb, 0);
  holdingTotal.textContent = `${freed.toFixed(1)} GB`;
  tidyNote.hidden = cleaned.size === 0;
  restoreBtn.hidden = cleaned.size === 0;
}

function initAppearance() {
  const btn = document.getElementById('appearanceToggle');
  if (!btn) return;
  const mq = matchMedia('(prefers-color-scheme: light)');
  const current = () => document.documentElement.dataset.theme || (mq.matches ? 'light' : 'dark');
  const sync = () => btn.setAttribute('aria-pressed', String(current() === 'light'));
  sync();
  btn.addEventListener('click', () => {
    const next = current() === 'light' ? 'dark' : 'light';
    const sys = mq.matches ? 'light' : 'dark';
    if (next === sys) {
      delete document.documentElement.dataset.theme;
      try { localStorage.removeItem('mycleanmac.appearance'); } catch {}
    } else {
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('mycleanmac.appearance', next); } catch {}
    }
    sync();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initAppearance();
  document.querySelectorAll('#langs button').forEach(btn => {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
  });
  document.getElementById('tidyBtn')?.addEventListener('click', () => {
    NODES.filter(n => n.kind === 'safe').forEach(n => cleaned.add(n.id));
    renderGalaxy();
    renderInspector();
  });
  document.getElementById('restoreBtn')?.addEventListener('click', () => {
    cleaned.clear();
    renderGalaxy();
    renderInspector();
  });
  const box = document.getElementById('macLightbox');
  const boxImg = box?.querySelector('img');
  const boxCap = box?.querySelector('.mac-lightbox__caption');
  document.getElementById('macScreens')?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-full]');
    if (!btn || !box || !boxImg) return;
    boxImg.src = btn.dataset.full;
    boxImg.alt = btn.dataset.caption || '';
    if (boxCap) boxCap.textContent = btn.dataset.caption || '';
    box.showModal();
  });
  box?.addEventListener('click', e => { if (e.target === box) box.close(); });
  applyLang(lang);
});
