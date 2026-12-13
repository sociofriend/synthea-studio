const STORAGE_THEME = 'joyful-armenian.appearance';
const STORAGE_LANG = 'joyful-armenian.lang';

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

const COPY = {
  en: {
    'brand.name': 'Joyful Armenian',
    'nav.preview': 'Play Preview', 'nav.screens': 'Screenshots', 'nav.features': 'Features',
    'nav.support': 'Support', 'nav.privacy': 'Privacy', 'nav.terms': 'Terms',
    'hero.badge': 'Grades 1–12 · «Մայրենի» & «Հայոց լեզու»',
    'hero.h1': 'Armenian grammar — taught through play.',
    'hero.lead': 'Travel across themed islands with Նռնիկ (Nrnik), learn rules through short cards and color-coded tables, and practice with interactive games and quizzes across all 12 school grades — 100% free, offline, and private.',
    'hero.storeTop': 'Upcoming · Free on the', 'hero.storeName': 'App Store (iPhone)',
    'hero.cta': 'Try «Նռնիկի ճամփան»',
    'hero.p1': '12 grades · 63 units · 245 lessons', 'hero.p2': '100% free · No ads or purchases',
    'hero.p3': 'Works completely offline', 'hero.p4': 'Zero data collected · iOS 17+',
    'preview.eyebrow': 'Interactive preview',
    'preview.h2': 'Guide Նռնիկ & explore grades 1–12',
    'preview.lead': 'Play real questions from «Նռնիկի ճամփան» (Nrnik’s Journey) and «Հոլովների զամբյուղներ» (Case Sorter), or browse all 12 school grades below.',
    'screens.eyebrow': 'Inside the app',
    'screens.h2': 'Built to make Armenian grammar joyful',
    'screens.lead': 'Real screenshots from Joyful Armenian — island map, Nrnik’s Journey, color-coded rule tables, Case Sorter, stars & streaks, and searchable Contents.',
    's1.cap': 'Grammar like a game', 's2.cap': 'Guide Նռնիկ through the village',
    's3.cap': 'Short, clear rule cards', 's4.cap': 'Play & sort grammatical cases',
    's5.cap': 'Collect stars & streaks', 's6.cap': 'Full course & search at hand',
    'features.eyebrow': 'What’s inside',
    'features.h2': 'Designed for students, parents, and teachers',
    'f1.title': 'Grades 1–12 · Every lesson open',
    'f1.body': 'Switch anytime between «Մայրենի» (grades 1–6) and «Հայոց լեզու» (grades 7–12) — 63 units and 245 lessons with progress saved per lesson.',
    'f2.title': '«Նռնիկի ճամփան» & «Հոլովների զամբյուղներ»',
    'f2.body': 'Pick the right grammatical case to guide Նռնիկ through the village, sort words into color-coded case baskets, and test yourself in every lesson.',
    'f3.title': 'Rule cards, tables & «Գիտե՞ս որ…»',
    'f3.body': 'Concise explanations, color-coded case tables, examples with textbook page numbers, and bonus «Did you know…» cards beyond the textbook.',
    'f4.title': 'Adapts to the student’s age',
    'f4.body': 'Grades 1–4 read one text size larger with Նռնիկ guiding every step; 5–9 uses the vibrant island map; 10–12 switches to a calmer high-school tone.',
    'f5.title': 'Searchable Contents & Stars',
    'f5.body': 'Switch between Play (Խաղ) and Contents (Բովանդակություն) to search any topic, rule, or word instantly, while earning stars, points, and daily streaks.',
    'f6.title': 'Free, offline & zero tracking',
    'f6.body': 'No ads, no in-app purchases, no accounts, and no third-party SDKs. Full Light/Dark mode, Dynamic Type wrapping, and Reduce Motion support.',
    'source.eyebrow': 'Curriculum sources',
    'source.h2': 'Aligned with approved school textbooks',
    'source.body1': 'Lessons follow the topics, order, and page numbers of the textbooks approved by the RA Ministry of Education, Science, Culture and Sport (lib.armedu.am) — including Grade 7 «Հայոց լեզու 7» (H. Zakaryan, Yu. Avetisyan, G. Mkrtchyan, L. Grigoryan; Yerevan: Zangak, 2023; ISBN 978-9939-99-038-5) and official textbooks for grades 1–12.',
    'source.body2': 'All rule explanations, examples, and games are written specifically for Joyful Armenian, and «Գիտե՞ս որ…» cards add extra knowledge beyond the textbook. The app is not affiliated with the textbook authors or publishers.'
  },
  hy: {
    'brand.name': 'Մայրենի',
    'nav.preview': 'Խաղալ նախադիտում', 'nav.screens': 'Էկրաններ', 'nav.features': 'Հնարավորություններ',
    'nav.support': 'Աջակցություն', 'nav.privacy': 'Գաղտնիություն', 'nav.terms': 'Պայմաններ',
    'hero.badge': '1–12 դասարան · «Մայրենի» և «Հայոց լեզու»',
    'hero.h1': 'Հայոց լեզվի քերականություն՝ խաղալով։',
    'hero.lead': 'Նռնիկի հետ շրջիր կղզիներով, սովորիր կանոնները կարճ քարտերով ու գունավոր աղյուսակներով և ստուգիր գիտելիքդ խաղերով ու թեստերով՝ 1–12 դասարանների ամբողջ ծրագրով։ Անվճար, առանց գովազդի և առանց ինտերնետի։',
    'hero.storeTop': 'Շուտով՝ անվճար', 'hero.storeName': 'App Store-ում (iPhone)',
    'hero.cta': 'Փորձել «Նռնիկի ճամփան»',
    'hero.p1': '12 դասարան · 63 բաժին · 245 դաս', 'hero.p2': 'Անվճար · Առանց գովազդի և գնումների',
    'hero.p3': 'Աշխատում է առանց ինտերնետի', 'hero.p4': 'Տվյալներ չի հավաքում · iOS 17+',
    'preview.eyebrow': 'Ինտերակտիվ նախադիտում',
    'preview.h2': 'Ուղեկցիր Նռնիկին և դիտիր 1–12 դասարանները',
    'preview.lead': 'Փորձիր իրական հարցեր «Նռնիկի ճամփան» և «Հոլովների զամբյուղներ» խաղերից կամ դիտիր բոլոր 12 դասարանների ծրագիրը։',
    'screens.eyebrow': 'Հավելվածի ներսում',
    'screens.h2': 'Քերականությունը՝ խաղի պես',
    'screens.lead': 'Իրական էկրաններ հավելվածից՝ կղզիների քարտեզը, «Նռնիկի ճամփան», կանոնի քարտերն ու աղյուսակները, «Հոլովների զամբյուղներ», աստղեր և որոնում։',
    's1.cap': 'Քերականությունը՝ խաղի պես', 's2.cap': 'Ուղեկցիր Նռնիկին',
    's3.cap': 'Կանոնները՝ կարճ ու պարզ', 's4.cap': 'Խաղա և սովորիր',
    's5.cap': 'Հավաքիր աստղեր', 's6.cap': 'Ամբողջ դասընթացը՝ ձեռքի տակ',
    'features.eyebrow': 'Ինչ կա ներսում',
    'features.h2': 'Աշակերտների, ծնողների և ուսուցիչների համար',
    'f1.title': '1–12 դասարան · Ամեն ինչ բաց է',
    'f1.body': 'Ցանկացած պահի ընտրիր «Մայրենի» (1–6) կամ «Հայոց լեզու» (7–12)՝ 63 բաժին և 245 դաս։ Առաջընթացը պահվում է ամեն դասի համար առանձին։',
    'f2.title': '«Նռնիկի ճամփան» և «Հոլովների զամբյուղներ»',
    'f2.body': 'Ընտրիր ճիշտ հոլովը, որ Նռնիկը գնա ճիշտ տեղ, դասավորիր բառերը հոլովի զամբյուղներում և անցիր թեստ ամեն դասում։',
    'f3.title': 'Կանոններ, աղյուսակներ և «Գիտե՞ս որ…»',
    'f3.body': 'Պարզ կանոններ, գունավոր հոլովների աղյուսակներ, օրինակներ դասագրքի էջի հղումով և հետաքրքիր «Գիտե՞ս որ…» քարտեր։',
    'f4.title': 'Հարմարվում է երեխայի տարիքին',
    'f4.body': '1–4 դասարաններում տեքստն ավելի մեծ է և Նռնիկն ուղեկցում է ամեն քայլին, 5–9-ում՝ կղզիների քարտեզն է, իսկ 10–12-ում՝ ավագ դպրոցի հանգիստ ոճը։',
    'f5.title': 'Որոնում և աստղեր',
    'f5.body': 'Անցիր «Խաղ» և «Բովանդակություն» բաժինների միջև՝ որոնելու ցանկացած թեմա, կանոն կամ բառ, և հավաքիր աստղեր, միավորներ ու օրերի շարք։',
    'f6.title': 'Անվճար, օֆլայն և անվտանգ',
    'f6.body': 'Առանց գովազդի, առանց գնումների, առանց գրանցման և առանց արտաքին SDK-ների։ Լուսավոր և մութ ռեժիմ, Dynamic Type և Reduce Motion։',
    'source.eyebrow': 'Աղբյուրներ',
    'source.h2': 'ՀՀ ԿԳՄՍՆ հաստատված դասագրքերով',
    'source.body1': 'Դասերը հետևում են ՀՀ կրթության, գիտության, մշակույթի և սպորտի նախարարության հաստատված դասագրքերի թեմաներին, հերթականությանը և էջերին (lib.armedu.am)՝ ներառյալ 7-րդ դասարանի «Հայոց լեզու 7»-ը (Հ. Զաքարյան, Յու. Ավետիսյան, Գ. Մկրտչյան, Լ. Գրիգորյան, «Զանգակ», 2023, ISBN 978-9939-99-038-5) և 1–12 դասարանների դասագրքերը։',
    'source.body2': 'Կանոնների շարադրանքը, օրինակներն ու խաղերը գրված են հավելվածի համար, իսկ «Գիտե՞ս որ…» քարտերը դասագրքից դուրս լրացուցիչ գիտելիք են։ Հավելվածը պաշտոնապես կապված չէ դասագրքերի հեղինակների կամ հրատարակչությունների հետ։'
  }
};

// Real steps from Joyful Armenian/Resources/curriculum.json (itemBanks.village)
const VILLAGE_STEPS = [
  {
    text: 'Առավոտյան Նռնիկը դուրս եկավ ___։',
    options: ['տնից', 'տնով', 'տուն', 'տան'],
    answer: 0,
    explain: {
      en: 'Correct! «տնից» is Ablative (բացառական — որտեղի՞ց / from home).',
      hy: 'Ճիշտ է․ «տնից» — բացառական հոլով (որտեղի՞ց / ինչի՞ց)։'
    }
  },
  {
    text: 'Ճանապարհին նա կանգ առավ ___ մոտ։',
    options: ['աղբյուրի', 'աղբյուրից', 'աղբյուրով', 'աղբյուրում'],
    answer: 0,
    explain: {
      en: 'Correct! «աղբյուրի մոտ» uses the Genitive-Dative case (սեռական-տրական).',
      hy: 'Ճիշտ է․ «աղբյուրի մոտ» — սեռական-տրական հոլով (ինչի՞ մոտ)։'
    }
  },
  {
    text: 'Նա սառը ջուր խմեց ___։',
    options: ['աղբյուրից', 'աղբյուրը', 'աղբյուրով', 'աղբյուրում'],
    answer: 0,
    explain: {
      en: 'Correct! «աղբյուրից» is Ablative (from the spring).',
      hy: 'Ճիշտ է․ «աղբյուրից» — բացառական հոլով (ինչի՞ց)։'
    }
  },
  {
    text: 'Շոգ էր, ու Նռնիկը լողաց ___։',
    options: ['գետում', 'գետից', 'գետի', 'գետով'],
    answer: 0,
    explain: {
      en: 'Correct! «գետում» is Locative (ներգոյական — in the river).',
      hy: 'Ճիշտ է․ «գետում» — ներգոյական հոլով (որտե՞ղ / ինչու՞մ)։'
    }
  }
];

// The 5 textbook cases of «գյուղ» (matching AppStore/header and Case Sorter)
const FIVE_CASES = [
  { word: 'գյուղ', hy: 'Ուղղական', en: 'Nominative', color: '#5B3DF0' },
  { word: 'գյուղի', hy: 'Սեռական-տրական', en: 'Genitive-Dative', color: '#1E88E5' },
  { word: 'գյուղից', hy: 'Բացառական', en: 'Ablative', color: '#E65100' },
  { word: 'գյուղով', hy: 'Գործիական', en: 'Instrumental', color: '#2E7D32' },
  { word: 'գյուղում', hy: 'Ներգոյական', en: 'Locative', color: '#C81E3C' }
];

// Real 12-grade catalog from Joyful Armenian/Resources/grades.json
const STAGES = [
  {
    id: 'elementary',
    label: { en: 'Elementary (1–4)', hy: 'Տարրական (1–4)' },
    note: { en: 'Larger lesson text · Նռնիկ guides every step', hy: 'Ավելի մեծ տառաչափ · Նռնիկն ուղեկցում է ամեն քայլին' },
    grades: [
      { n: 1, subject: 'Մայրենի', units: 5, lessons: 21, hy: 'Տառեր, հնչյուններ, առաջին նախադասությունները', en: 'Letters, sounds & first sentences' },
      { n: 2, subject: 'Մայրենի', units: 5, lessons: 22, hy: 'Հնչյուն և տառ, բառի կազմը, նախադասություն', en: 'Sound & letter, word structure, sentence' },
      { n: 3, subject: 'Մայրենի', units: 5, lessons: 19, hy: 'Բառակապակցություն, խոսքի մասեր, գրավոր խոսք', en: 'Word phrases, parts of speech, writing' },
      { n: 4, subject: 'Մայրենի', units: 6, lessons: 18, hy: 'Գոյական, բայ, ածական, թվական', en: 'Noun, verb, adjective & numeral' }
    ]
  },
  {
    id: 'middle',
    label: { en: 'Middle (5–9)', hy: 'Միջին (5–9)' },
    note: { en: 'Island map · Full grammar & interactive case games', hy: 'Կղզիների քարտեզ · Քերականություն և հոլովների խաղեր' },
    grades: [
      { n: 5, subject: 'Մայրենի', units: 6, lessons: 23, hy: 'Հնչյուններ, ուղղագրություն, բառի իմաստը', en: 'Phonetics, spelling & word meaning' },
      { n: 6, subject: 'Մայրենի', units: 6, lessons: 22, hy: 'Վանկ, բառապաշար, պատկերավորման միջոցներ', en: 'Syllables, vocabulary & figures of speech' },
      { n: 7, subject: 'Հայոց լեզու', units: 7, lessons: 34, hy: 'Խոսքի մասեր, հոլովներ, բայի ձևեր', en: 'Parts of speech, cases & verb forms' },
      { n: 8, subject: 'Հայոց լեզու', units: 5, lessons: 21, hy: 'Բառակապակցություն, պարզ նախադասության անդամներ', en: 'Phrases & simple sentence members' },
      { n: 9, subject: 'Հայոց լեզու', units: 4, lessons: 15, hy: 'Բարդ նախադասություն, ուղղակի և անուղղակի խոսք', en: 'Compound sentences & direct/indirect speech' }
    ]
  },
  {
    id: 'high',
    label: { en: 'High School (10–12)', hy: 'Ավագ դպրոց (10–12)' },
    note: { en: 'Calmer tone · Clean symbols for focused exam prep', hy: 'Հանգիստ ոճ · Մաքուր խորհրդանիշներ ավագ դպրոցի համար' },
    grades: [
      { n: 10, subject: 'Հայոց լեզու', units: 5, lessons: 21, hy: 'Հայերենի պատմությունը, բառագիտություն', en: 'History of Armenian & lexicology' },
      { n: 11, subject: 'Հայոց լեզու', units: 5, lessons: 17, hy: 'Գրական հայերեն և բարբառներ, կետադրություն', en: 'Literary Armenian, dialects & punctuation' },
      { n: 12, subject: 'Հայոց լեզու', units: 4, lessons: 12, hy: 'Ոճաբանություն, գործնական գրություններ', en: 'Stylistics & formal writing' }
    ]
  }
];

let lang = 'en';
try { const s = localStorage.getItem(STORAGE_LANG); if (s === 'hy' || s === 'en') lang = s; } catch {}

let mode = 'journey'; // 'journey' | 'cases' | 'grades'
let stepIdx = 0;
let score = 0;
let answered = false;
let stageIdx = 1; // Middle school (includes grade 7)

const langBtn = document.getElementById('langToggle');
const modeTabsEl = document.getElementById('modeTabs');
const scoreEl = document.getElementById('previewScore');
const stageEl = document.getElementById('previewStage');

const MODES = [
  { id: 'journey', label: { en: 'Nrnik’s Journey', hy: '«Նռնիկի ճամփան»' } },
  { id: 'cases', label: { en: '5 Textbook Cases', hy: '5 հոլովները' } },
  { id: 'grades', label: { en: 'Grades 1–12', hy: '1–12 դասարան' } }
];

function renderTabs() {
  if (!modeTabsEl) return;
  modeTabsEl.innerHTML = '';
  MODES.forEach(m => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn';
    btn.role = 'tab';
    btn.setAttribute('aria-selected', String(m.id === mode));
    btn.textContent = m.label[lang];
    btn.addEventListener('click', () => {
      mode = m.id;
      renderPreview();
    });
    modeTabsEl.appendChild(btn);
  });
}

function renderJourney() {
  const total = VILLAGE_STEPS.length;
  if (scoreEl) scoreEl.textContent = lang === 'hy' ? `★ ${score} / ${total}` : `★ Stars: ${score} / ${total}`;
  stageEl.innerHTML = '';

  const done = stepIdx >= total;
  const banner = document.createElement('div');
  banner.className = 'story-banner';
  banner.innerHTML = `<p class="story-banner__label">${lang === 'hy' ? 'Հոլովների գյուղ · «Նռնիկի ճամփան»' : 'Village of Cases · «Նռնիկի ճամփան»'}</p>`;
  const p = document.createElement('p');
  p.className = 'story-banner__text';
  p.textContent = done
    ? (lang === 'hy' ? `Հրաշալի է։ Դու օգնեցիր Նռնիկին՝ ${total}-ից ${score} ճիշտ պատասխանով։` : `Well done! You guided Նռնիկ with ${score} out of ${total} right.`)
    : VILLAGE_STEPS[stepIdx].text;
  banner.appendChild(p);
  stageEl.appendChild(banner);

  const box = document.createElement('div');
  box.className = 'quiz-box';
  const meta = document.createElement('div');
  meta.className = 'quiz-box__meta';
  const stepSpan = document.createElement('span');
  stepSpan.className = 'quiz-box__step';
  stepSpan.textContent = done
    ? (lang === 'hy' ? 'Ճամփան ավարտված է' : 'Journey complete')
    : (lang === 'hy' ? `Քայլ ${stepIdx + 1} / ${total}` : `Step ${stepIdx + 1} of ${total}`);
  meta.appendChild(stepSpan);

  if (done) {
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'quiz-reset';
    reset.textContent = lang === 'hy' ? 'Խաղալ նորից' : 'Play again';
    reset.addEventListener('click', () => { stepIdx = 0; score = 0; answered = false; renderPreview(); });
    meta.appendChild(reset);
    box.appendChild(meta);
    const fb = document.createElement('p');
    fb.className = 'quiz-feedback is-correct';
    fb.textContent = lang === 'hy' ? 'Դիտիր նաև «5 հոլովները» կամ «1–12 դասարան» բաժինները վերևում։' : 'Explore the 5 Textbook Cases or Grades 1–12 tabs above.';
    box.appendChild(fb);
    stageEl.appendChild(box);
    return;
  }

  box.appendChild(meta);
  const opts = document.createElement('div');
  opts.className = 'quiz-options';
  const fb = document.createElement('p');
  fb.className = 'quiz-feedback';

  const cur = VILLAGE_STEPS[stepIdx];
  cur.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-opt';
    btn.textContent = opt;
    btn.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      opts.querySelectorAll('.quiz-opt').forEach((b, i) => {
        b.disabled = true;
        if (i === cur.answer) b.classList.add('is-correct');
        else if (i === idx) b.classList.add('is-wrong');
      });
      const ok = idx === cur.answer;
      if (ok) score += 1;
      if (scoreEl) scoreEl.textContent = lang === 'hy' ? `★ ${score} / ${total}` : `★ Stars: ${score} / ${total}`;
      fb.className = `quiz-feedback ${ok ? 'is-correct' : 'is-wrong'}`;
      fb.textContent = ok
        ? cur.explain[lang]
        : (lang === 'hy' ? `Ճիշտ պատասխանն է՝ «${cur.options[cur.answer]}»։` : `The right answer is «${cur.options[cur.answer]}».`);
      setTimeout(() => { stepIdx += 1; answered = false; renderPreview(); }, 1400);
    });
    opts.appendChild(btn);
  });

  box.appendChild(opts);
  box.appendChild(fb);
  stageEl.appendChild(box);
}

function renderCases() {
  if (scoreEl) scoreEl.textContent = lang === 'hy' ? 'Գույներով հոլովներ' : 'Color-coded cases';
  stageEl.innerHTML = '';

  const banner = document.createElement('div');
  banner.className = 'story-banner';
  banner.innerHTML = `<p class="story-banner__label">${lang === 'hy' ? '«Հայոց լեզու 7» · Գոյականի 5 հոլովները' : '«Հայոց լեզու 7» · The 5 textbook cases'}</p>`;
  const p = document.createElement('p');
  p.className = 'story-banner__text';
  p.textContent = lang === 'hy'
    ? 'Ամեն հոլով հավելվածում ունի իր հաստատուն գույնը՝ աղյուսակներում և «Հոլովների զամբյուղներ» խաղում։'
    : 'Every case keeps the same color across rule tables and the Case Sorter game — here shown with «գյուղ» (village):';
  banner.appendChild(p);
  stageEl.appendChild(banner);

  const strip = document.createElement('div');
  strip.className = 'case-strip';
  FIVE_CASES.forEach(c => {
    const card = document.createElement('div');
    card.className = 'case-chip';
    card.style.setProperty('--c', c.color);
    card.innerHTML = `<b>${c.word}</b><small>${lang === 'hy' ? c.hy : `${c.en} · ${c.hy}`}</small>`;
    strip.appendChild(card);
  });
  stageEl.appendChild(strip);
}

function renderGrades() {
  if (scoreEl) scoreEl.textContent = lang === 'hy' ? '63 բաժին · 245 դաս' : '63 units · 245 lessons';
  stageEl.innerHTML = '';

  const tabs = document.createElement('div');
  tabs.className = 'stage-tabs';
  STAGES.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn';
    btn.setAttribute('aria-selected', String(idx === stageIdx));
    btn.textContent = s.label[lang];
    btn.addEventListener('click', () => { stageIdx = idx; renderGrades(); });
    tabs.appendChild(btn);
  });
  stageEl.appendChild(tabs);

  const curStage = STAGES[stageIdx];
  const banner = document.createElement('div');
  banner.className = 'story-banner';
  banner.innerHTML = `<p class="story-banner__label">${curStage.label[lang]}</p><p class="story-banner__text">${curStage.note[lang]}</p>`;
  stageEl.appendChild(banner);

  const ul = document.createElement('ul');
  ul.className = 'grade-list';
  curStage.grades.forEach(g => {
    const li = document.createElement('li');
    li.className = 'grade-row';
    const metaText = lang === 'hy' ? `${g.units} բաժին · ${g.lessons} դաս` : `${g.units} units · ${g.lessons} lessons`;
    li.innerHTML = `
      <span class="grade-row__num">${g.n}</span>
      <div>
        <div class="grade-row__title">${g.subject} ${g.n}</div>
        <div class="grade-row__focus">${lang === 'hy' ? g.hy : g.en}</div>
      </div>
      <span class="grade-row__meta">${metaText}</span>`;
    ul.appendChild(li);
  });
  stageEl.appendChild(ul);
}

function renderPreview() {
  renderTabs();
  if (mode === 'journey') renderJourney();
  else if (mode === 'cases') renderCases();
  else renderGrades();
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (COPY[lang][key]) el.textContent = COPY[lang][key];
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
