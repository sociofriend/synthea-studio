const STORAGE_THEME = 'dasacucak.appearance';

// Theme toggle (follows system until overridden, persisted only while it differs)
const appearanceBtn = document.getElementById('appearanceToggle');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function currentTheme() {
  return document.documentElement.dataset.theme || (systemDark.matches ? 'dark' : 'light');
}
function syncThemeButton() {
  if (!appearanceBtn) return;
  appearanceBtn.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
}
appearanceBtn?.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  const sys = systemDark.matches ? 'dark' : 'light';
  if (next === sys) {
    delete document.documentElement.dataset.theme;
    try { localStorage.removeItem(STORAGE_THEME); } catch {}
  } else {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(STORAGE_THEME, next); } catch {}
  }
  syncThemeButton();
});
systemDark.addEventListener('change', syncThemeButton);
syncThemeButton();

// EN / HY copy
const COPY = {
  en: {
    'nav.preview': 'Preview', 'nav.screens': 'Screenshots', 'nav.features': 'Features', 'nav.support': 'Support',
    'nav.privacy': 'Privacy', 'nav.terms': 'Terms',
    'hero.badge': 'Built for Armenian schools · Grades 1–12',
    'hero.h1': 'Lessons, homework & backpack — all in one cheerful place.',
    'hero.lead': 'A native iOS school companion crafted for kids, parents, and teachers. Scan a timetable from a photo or PDF on-device, track homework streaks, save blackboard photos and files, and stay synced with your class — with zero ads and zero tracking.',
    'hero.storeTop': 'Coming soon on the', 'hero.storeName': 'App Store',
    'hero.cta': 'Try interactive preview',
    'hero.p1': '100% on-device OCR', 'hero.p2': 'No ads · No account required',
    'hero.p3': '10 themes & app icons', 'hero.p4': 'Home Screen Widgets',
    'preview.eyebrow': 'Interactive preview',
    'preview.h2': 'Your school day at a glance',
    'preview.lead': 'Switch weekdays or school stages below to see how subject icons adapt to the child’s grade — keeping colors consistent for instant recognition.',
    'screens.eyebrow': 'Inside the app',
    'screens.h2': 'Designed to be joyful and effortless',
    'screens.lead': 'App Store promotional screenshots from Դասացուցակ — Today’s countdown, On-device OCR Scan, Weekly Schedule, Homework Hub, Lesson Details, and 10 Themes.',
    's1.cap': 'Today & live countdown',
    's2.cap': 'On-device camera & PDF scan',
    's3.cap': 'Calendar & weekly schedule',
    's4.cap': 'Homework, streaks & notes hub',
    's5.cap': 'Lesson notes, photos & files',
    's6.cap': '10 cheerful & calm themes',
    'promo.ipadTitle': 'Designed for iPad too — Light & Midnight Dark',
    'promo.ipad1': 'iPad · Today’s classes & live countdown',
    'promo.ipad2': 'iPad · Midnight Dark theme',
    'promo.bannersTitle': 'Highlights',
    'promo.b1': 'Live countdown & daily backpack checklist',
    'promo.b2': 'Scan timetables & keep study notes in one place',
    'promo.b3': 'Built for school, university & 3 languages (ՀԱՅ · EN · РУ)',
    'features.eyebrow': 'Everything a student needs',
    'features.h2': 'Built for real Armenian school routines',
    'f1.title': 'Scan from camera, screenshot or PDF',
    'f1.body': 'On-device Armenian OCR reads printed timetables and e-diary screenshots, compares them against your current schedule, and highlights every change before you save.',
    'f2.title': 'Smart backpack checklist',
    'f2.body': 'Automatically lists tomorrow’s books and notebooks plus your own extras (sports kit, water bottle, keys) so nothing gets left at home.',
    'f3.title': 'Homework streaks, XP & trophies',
    'f3.body': 'Ticking off homework earns stars, streaks, levels, and unlockable badges — plus a one-tap summary card classmates can share and compare.',
    'f4.title': 'Notes, media gallery & files',
    'f4.body': 'Attach blackboard photos, videos, and PDFs to any lesson and browse everything in a clean subject-filtered gallery.',
    'f5.title': 'Laconic Class Rooms & 1-tap sharing',
    'f5.body': 'Share tasks, notes, or a day’s lessons as .dasacucak files that import automatically — or join a teacher-moderated Class Room focused strictly on today and tomorrow.',
    'f6.title': '10 themes, icons & school years',
    'f6.body': 'Pick from 10 playful and calm themes (each with matching Light, Dark, and Tinted app icons and themed canvases) and archive schedules by academic year.',
    'support.eyebrow': 'Support & legal',
    'support.h2': 'Need help or have feedback?',
    'support.body': 'Դասացուցակ is crafted by Synthéa in Armenia. Reach out anytime for support, school curriculum requests, or privacy questions.'
  },
  hy: {
    'nav.preview': 'Նախադիտում', 'nav.screens': 'Էկրաններ', 'nav.features': 'Հնարավորություններ', 'nav.support': 'Աջակցություն',
    'nav.privacy': 'Գաղտնիություն', 'nav.terms': 'Պայմաններ',
    'hero.badge': 'Հայկական դպրոցների համար · 1–12 դասարան',
    'hero.h1': 'Դասերը, տնայինները և պայուսակը՝ մեկ ուրախ տեղում։',
    'hero.lead': 'Հայերեն iOS հավելված աշակերտների, ծնողների և ուսուցիչների համար։ Սկանավորիր դասացուցակը նկարից կամ PDF-ից, հետևիր տնայիններին ու աստղերին, պահիր գրատախտակի նկարներն ու ֆայլերը՝ առանց գովազդի և հետևման։',
    'hero.storeTop': 'Շուտով՝', 'hero.storeName': 'App Store-ում',
    'hero.cta': 'Փորձել նախադիտումը',
    'hero.p1': 'Տեղային հայերեն OCR', 'hero.p2': 'Առանց գովազդի և գրանցման',
    'hero.p3': '10 ոճ և պատկերակ', 'hero.p4': 'Էկրանի Widget-ներ',
    'preview.eyebrow': 'Ինտերակտիվ նախադիտում',
    'preview.h2': 'Դպրոցական օրը՝ մեկ հայացքով',
    'preview.lead': 'Փոխիր օրը կամ դասարանի խումբը՝ տեսնելու համար, թե ինչպես են առարկաների պատկերակները հարմարվում երեխայի տարիքին։',
    'screens.eyebrow': 'Հավելվածի ներսում',
    'screens.h2': 'Գունեղ, պարզ և հաճելի օգտագործման համար',
    'screens.lead': 'Դասացուցակի պաշտոնական էկրանները՝ Այսօրվա ժամանակացույցը, Տեղային սկանավորումը, Շաբաթվա դասացուցակը, Անելիքները, Դասի էջը և 10 թեմաները։',
    's1.cap': 'Այսօրվա դասերը և պայուսակը',
    's2.cap': 'Սկանավորում տեսախցիկից և PDF-ից',
    's3.cap': 'Օրացույց և շաբաթվա դասացուցակ',
    's4.cap': 'Տնայիններ, աստղեր և գրառումներ',
    's5.cap': 'Դասի գրառումներ, նկարներ և ֆայլեր',
    's6.cap': '10 գունեղ և հանգիստ թեմա',
    'promo.ipadTitle': 'Նաև iPad-ի համար՝ Լուսավոր և Մութ ռեժիմով',
    'promo.ipad1': 'iPad · Այսօրվա դասերը և ժամանակացույցը',
    'promo.ipad2': 'iPad · Midnight Dark թեմա',
    'promo.bannersTitle': 'Առավելությունները',
    'promo.b1': 'Դասի հետհաշվարկ և պայուսակի ցուցակ',
    'promo.b2': 'Դասացուցակի սկանավորում և դասի գրառումներ',
    'promo.b3': 'Դպրոցի, համալսարանի և 3 լեզվի համար (ՀԱՅ · EN · РУ)',
    'features.eyebrow': 'Ամեն ինչ՝ մեկ հավելվածում',
    'features.h2': 'Ստեղծված հայկական դպրոցի առօրյայի համար',
    'f1.title': 'Սկանավորում տեսախցիկից, նկարից և PDF-ից',
    'f1.body': 'Տեղային հայերեն OCR-ը կարդում է դասացուցակը, համեմատում ներկայիս հետ և ցույց տալիս բոլոր փոփոխությունները՝ նախքան պահելը։',
    'f2.title': 'Խելացի պայուսակի ցուցակ',
    'f2.body': 'Ավտոմատ ցույց է տալիս հաջորդ օրվա գրքերն ու տետրերը, ինչպես նաև քո անձնական իրերը, որ ոչինչ չմոռանաս։',
    'f3.title': 'Աստղեր, շարունակական օրեր և մրցանակներ',
    'f3.body': 'Ավարտված տնայինների համար հավաքիր XP, բարձրացրու մակարդակդ և կիսվիր արդյունքներով դասընկերներիդ հետ։',
    'f4.title': 'Գրառումներ, մեդիա և ֆայլեր',
    'f4.body': 'Կցիր գրատախտակի նկարներ, տեսանյութեր և PDF-ներ ցանկացած դասի և հեշտությամբ գտիր դրանք պատկերասրահում։',
    'f5.title': 'Դասարանի սենյակ և 1-հպում կիսվել',
    'f5.body': 'Ուղարկիր տնային, գրառում կամ օրվա դասեր .dasacucak ֆայլով, որն ավտոմատ ավելանում է, կամ միացիր դասարանի սենյակին։',
    'f6.title': '10 թեմա, պատկերակներ և ուս. տարիներ',
    'f6.body': 'Ընտրիր 10 ոճերից մեկը՝ համապատասխան պատկերակով և ֆոնով, և պահիր նախորդ տարիների դասացուցակները։',
    'support.eyebrow': 'Աջակցություն և իրավական',
    'support.h2': 'Հարցեր կամ առաջարկներ ունե՞ս',
    'support.body': 'Դասացուցակը ստեղծվել է Synthéa-ի կողմից Հայաստանում։ Գրիր մեզ ցանկացած հարցի կամ առաջարկի դեպքում։'
  }
};

const STORAGE_LANG = 'dasacucak.lang';
let lang = 'en';
try { const s = localStorage.getItem(STORAGE_LANG); if (s === 'hy' || s === 'en') lang = s; } catch {}
const langBtn = document.getElementById('langToggle');
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (COPY[lang][key]) el.textContent = COPY[lang][key];
  });
  document.querySelectorAll('[data-lang-src]').forEach(img => {
    const tpl = img.getAttribute('data-lang-src');
    if (tpl) img.src = tpl.replace('{lang}', lang);
  });
  if (langBtn) langBtn.textContent = lang === 'en' ? 'ՀԱՅ' : 'EN';
  try { localStorage.setItem(STORAGE_LANG, lang); } catch {}
  renderPreview();
}
langBtn?.addEventListener('click', () => {
  lang = lang === 'en' ? 'hy' : 'en';
  applyLang();
});
applyLang();

// Curriculum-accurate schedules per school stage (ՀՀ ԿԳՄՍՆ N 136-Ն)
const STAGE_SCHEDULES = [
  // Stage 0: Grades 1–4 (Primary — no Algebra, Biology, Physics, or Chemistry)
  [
    { id: 'mon', label: 'Երկ', full: 'Երկուշաբթի', time: '08:30–12:40', lessons: [
      { t: '08:30', name: 'Մայրենի', color: '#ea580c', icon: '✏️', tag: '📚 1' },
      { t: '09:20', name: 'Մաթեմատիկա', color: '#2563eb', icon: '123' },
      { t: '10:15', name: 'Ես և շրջակա աշխարհը', color: '#16a34a', icon: '🌳' },
      { t: '11:05', name: 'Ֆիզկուլտուրա', color: '#ec4899', icon: '🤸' },
      { t: '11:55', name: 'Կերպարվեստ', color: '#d97706', icon: '🖌', tag: '🎨' },
    ]},
    { id: 'wed', label: 'Չոր', full: 'Չորեքշաբթի', time: '08:30–12:40', lessons: [
      { t: '08:30', name: 'Մայրենի', color: '#ea580c', icon: '✏️' },
      { t: '09:20', name: 'Մաթեմատիկա', color: '#2563eb', icon: '123', tag: '📚 1' },
      { t: '10:15', name: 'Անգլերեն', color: '#4f46e5', icon: 'abc' },
      { t: '11:05', name: 'Շախմատ', color: '#92400e', icon: '♟' },
      { t: '11:55', name: 'Երաժշտություն', color: '#9333ea', icon: '🎵' },
    ]},
    { id: 'thu', label: 'Հնգ', full: 'Հինգշաբթի', time: '08:30–12:40', lessons: [
      { t: '08:30', name: 'Մաթեմատիկա', color: '#2563eb', icon: '123' },
      { t: '09:20', name: 'Ռուսաց լեզու', color: '#dc2626', icon: '📕' },
      { t: '10:15', name: 'Ես և շրջակա աշխարհը', color: '#16a34a', icon: '🌳', tag: '📷 1' },
      { t: '11:05', name: 'Թվային գրագիտություն', color: '#4b5563', icon: '🖱' },
      { t: '11:55', name: 'Տեխնոլոգիա', color: '#ea580c', icon: '✂️' },
    ]}
  ],
  // Stage 1: Grades 5–9 (Middle school)
  [
    { id: 'mon', label: 'Երկ', full: 'Երկուշաբթի', time: '08:15–12:45, 13:40–15:15', lessons: [
      { t: '08:15', name: 'Մաթեմատիկայի հատուկ դասընթաց', color: '#2563eb', icon: '±', tag: '📚 1' },
      { t: '09:05', name: 'Ֆիզկուլտուրա', color: '#ec4899', icon: '🏃' },
      { t: '09:55', name: 'Հանրահաշիվ', color: '#2563eb', icon: '√x' },
      { t: '12:00', name: 'Աշխարհագրություն', color: '#0d9488', icon: '🗺' },
      { t: '13:40', name: 'Հայաստանի պատմություն', color: '#92400e', icon: '🏛', tag: '✏️' },
    ]},
    { id: 'wed', label: 'Չոր', full: 'Չորեքշաբթի', time: '08:15–14:25', lessons: [
      { t: '08:15', name: 'Հայոց լեզու', color: '#ea580c', icon: '📖' },
      { t: '09:05', name: 'Գրականություն', color: '#ea580c', icon: '📘' },
      { t: '11:10', name: 'Ֆիզիկա', color: '#0284c7', icon: '⚡️', tag: '📚 2' },
      { t: '12:00', name: 'Քիմիա', color: '#059669', icon: '🧪' },
      { t: '13:40', name: 'Աշխարհագրություն', color: '#0d9488', icon: '🗺' },
    ]},
    { id: 'thu', label: 'Հնգ', full: 'Հինգշաբթի', time: '08:15–14:25', lessons: [
      { t: '08:15', name: 'Հանրահաշիվ', color: '#2563eb', icon: '√x' },
      { t: '09:55', name: 'Ռուսաց լեզու', color: '#dc2626', icon: '📕' },
      { t: '12:50', name: 'Կենսաբանություն', color: '#16a34a', icon: '🌿', tag: '📷 2' },
      { t: '13:40', name: 'Թվային գրագիտություն', color: '#4b5563', icon: '💻' },
    ]}
  ],
  // Stage 2: Grades 10–12 (High school)
  [
    { id: 'mon', label: 'Երկ', full: 'Երկուշաբթի', time: '08:30–14:10', lessons: [
      { t: '08:30', name: 'Հանրահաշիվ և մաթ. անալիզ', color: '#2563eb', icon: 'f(x)', tag: '📚 2' },
      { t: '09:20', name: 'Երկրաչափություն', color: '#2563eb', icon: '🧊' },
      { t: '10:15', name: 'Ֆիզիկա', color: '#0284c7', icon: '⚛️' },
      { t: '11:30', name: 'Հայաստանի պատմություն', color: '#92400e', icon: '📜', tag: '✏️' },
      { t: '12:20', name: 'ՆԶՊ', color: '#4d7c0f', icon: '🛡' },
    ]},
    { id: 'wed', label: 'Չոր', full: 'Չորեքշաբթի', time: '08:30–14:10', lessons: [
      { t: '08:30', name: 'Հայոց լեզու', color: '#ea580c', icon: '📖' },
      { t: '09:20', name: 'Հայ գրականություն', color: '#ea580c', icon: '📚' },
      { t: '10:15', name: 'Կենսաբանություն', color: '#16a34a', icon: '🦠', tag: '📷 3' },
      { t: '11:30', name: 'Քիմիա', color: '#059669', icon: '🧪' },
      { t: '12:20', name: 'Աշխարհագրություն', color: '#0d9488', icon: '🌎' },
    ]},
    { id: 'thu', label: 'Հնգ', full: 'Հինգշաբթի', time: '08:30–13:20', lessons: [
      { t: '08:30', name: 'Հանրահաշիվ և մաթ. անալիզ', color: '#2563eb', icon: 'f(x)' },
      { t: '09:20', name: 'Անգլերեն', color: '#4f46e5', icon: '🌍' },
      { t: '10:15', name: 'Հասարակագիտություն', color: '#4f46e5', icon: '👥', tag: '📚 1' },
      { t: '11:30', name: 'Թվային գրագիտություն', color: '#4b5563', icon: '</>' },
    ]}
  ]
];

const STAGES = [
  { id: 0, en: 'Grades 1–4', hy: '1–4 դաս.' },
  { id: 1, en: 'Grades 5–9', hy: '5–9 դաս.' },
  { id: 2, en: 'Grades 10–12', hy: '10–12 դաս.' }
];

let activeDay = 0;
let activeStage = 1;

function renderPreview() {
  const dayTabs = document.getElementById('dayTabs');
  const stageTabs = document.getElementById('stageTabs');
  const summary = document.getElementById('previewSummary');
  const list = document.getElementById('lessonList');
  if (!dayTabs || !stageTabs || !summary || !list) return;

  const days = STAGE_SCHEDULES[activeStage];
  dayTabs.innerHTML = days.map((d, i) =>
    `<button class="pill-btn" role="tab" aria-selected="${i === activeDay}" data-day="${i}">${d.label}</button>`
  ).join('');
  stageTabs.innerHTML = STAGES.map((s, i) =>
    `<button class="pill-btn" role="tab" aria-selected="${i === activeStage}" data-stage="${i}">${lang === 'en' ? s.en : s.hy}</button>`
  ).join('');

  const day = days[activeDay];
  summary.innerHTML = `<span>🚀 ${day.full}</span><span>🕒 ${day.time}</span>`;
  list.innerHTML = day.lessons.map((l, idx) => `
    <li class="lesson-row">
      <span class="lesson-row__time">${l.t}</span>
      <span class="lesson-row__icon" style="background:${l.color}">${l.icon}</span>
      <div>
        <div class="lesson-row__title">${l.name}</div>
        <div class="lesson-row__sub">${idx + 1}-րդ դաս</div>
      </div>
      ${l.tag ? `<span class="lesson-row__tag">${l.tag}</span>` : ''}
    </li>
  `).join('');

  dayTabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    activeDay = Number(b.dataset.day); renderPreview();
  }));
  stageTabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    activeStage = Number(b.dataset.stage); renderPreview();
  }));
}

renderPreview();
