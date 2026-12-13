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

// EN / HY copy
const COPY = {
  en: {
    'brand.name': 'Joyful Armenian',
    'nav.preview': 'Try a Lesson', 'nav.curriculum': 'Curriculum', 'nav.features': 'Features', 'nav.support': 'Support',
    'nav.privacy': 'Privacy', 'nav.terms': 'Terms',
    'hero.badge': '7th-Grade Armenian Grammar · «Հայոց լեզու 7»',
    'hero.h1': 'Armenian grammar made clear, playful, and joyful.',
    'hero.lead': 'Մայրենի 7 turns the full 7th-grade Armenian grammar curriculum into 7 structured units and 34 bite-sized lessons — pairing concise rule cards with interactive quizzes and games. 100% offline, Kids-safe, with zero ads or tracking.',
    'hero.storeTop': 'Coming soon on the', 'hero.storeName': 'App Store',
    'hero.cta': 'Try a sample lesson',
    'hero.p1': '7 units · 34 lessons', 'hero.p2': 'Rule cards, quizzes & games',
    'hero.p3': '100% offline · On-device progress', 'hero.p4': 'Kids-safe · Zero ads or tracking',
    'preview.eyebrow': 'Interactive preview',
    'preview.h2': 'Read a rule card, then test yourself',
    'preview.lead': 'Pick a 7th-grade grammar topic below to explore how Joyful Armenian pairs clear rule cards with short, instant-feedback practice questions.',
    'preview.ruleLabel': 'Rule card',
    'preview.tryAgain': 'Try again',
    'curriculum.eyebrow': 'Structured course',
    'curriculum.h2': '7 units & 34 lessons aligned with «Հայոց լեզու 7»',
    'curriculum.lead': 'Follows the 7th-grade Armenian grammar curriculum step by step — from phonetics and word formation to morphology, parts of speech, and syntax.',
    'u1.title': 'Language & Speech',
    'u1.body': 'Communication, literary Armenian, speech styles, and clear expression.',
    'u2.title': 'Phonetics & Orthography',
    'u2.body': 'Vowels, consonants, sound alternations, and core Armenian spelling rules (է/ե, օ/ո, յ, ր/ռ).',
    'u3.title': 'Lexicology & Word Formation',
    'u3.body': 'Roots, prefixes, suffixes, and building simple, derived, and compound words.',
    'u4.title': 'Nouns & Adjectives',
    'u4.body': 'The 7 Armenian grammatical cases, declensions, articles, and degrees of comparison.',
    'u5.title': 'Numerals, Pronouns & Verbs',
    'u5.body': 'Pronoun types, verb conjugations, moods, tenses, and active/passive forms.',
    'u6.title': 'Uninflected Parts of Speech',
    'u6.body': 'Adverbs, postpositions, conjunctions, particles, and interjections in context.',
    'u7.title': 'Syntax & Punctuation',
    'u7.body': 'Subject, predicate, modifiers, sentence structure, and Armenian punctuation marks.',
    'features.eyebrow': 'Designed for young learners',
    'features.h2': 'Short sessions that actually stick',
    'f1.title': 'Bite-sized lessons & rule cards',
    'f1.body': 'Every topic starts with a visual, distraction-free rule card and real examples so students grasp the "why" before practicing.',
    'f2.title': 'Interactive quizzes & mini-games',
    'f2.body': 'Reinforce grammar rules through varied practice exercises and playful games with immediate, encouraging explanations.',
    'f3.title': 'Clear progress across 34 lessons',
    'f3.body': 'Track completed lessons, review tricky rules anytime, and build steady daily study habits — saved privately on-device with SwiftData.',
    'f4.title': 'Works 100% offline',
    'f4.body': 'The entire 7-unit curriculum is bundled inside the app — study on the bus, at school, or on vacation with no internet required.',
    'f5.title': 'Kids-category privacy by design',
    'f5.body': 'Zero third-party SDKs, zero ads, no account creation, and no personal data collection. Parents can hand over their iPhone or iPad with confidence.',
    'f6.title': 'Native SwiftUI for iPhone & iPad',
    'f6.body': 'Crafted natively for iOS 17+ with fluid animations, Dynamic Type support, and both Light and Dark appearances.',
    'support.eyebrow': 'Support & legal',
    'support.h2': 'Need help or have feedback?',
    'support.body': 'Joyful Armenian (Մայրենի 7) is crafted by Synthéa in Armenia. Reach out anytime for student or teacher support, curriculum suggestions, or privacy questions.'
  },
  hy: {
    'brand.name': 'Մայրենի 7',
    'nav.preview': 'Փորձել դաս', 'nav.curriculum': 'Ծրագիր', 'nav.features': 'Հնարավորություններ', 'nav.support': 'Աջակցություն',
    'nav.privacy': 'Գաղտնիություն', 'nav.terms': 'Պայմաններ',
    'hero.badge': '7-րդ դասարանի քերականություն · «Հայոց լեզու 7»',
    'hero.h1': 'Հայոց լեզվի քերականությունը՝ պարզ, խաղային և ուրախ։',
    'hero.lead': '«Մայրենի 7»-ը 7-րդ դասարանի «Հայոց լեզու 7» դասընթացը վերածում է 7 բաժնից և 34 կարճ դասից բաղկացած հետաքրքիր ճամփորդության՝ կանոնների քարտերով, վիկտորինաներով և խաղերով։ Ամբողջությամբ օֆլայն՝ առանց գովազդի և հետևման։',
    'hero.storeTop': 'Շուտով՝', 'hero.storeName': 'App Store-ում',
    'hero.cta': 'Փորձել օրինակ դասը',
    'hero.p1': '7 բաժին · 34 դաս', 'hero.p2': 'Կանոնի քարտեր, թեստեր և խաղեր',
    'hero.p3': '100% օֆլայն · Տեղային առաջընթաց', 'hero.p4': 'Երեխաների համար անվտանգ · Առանց գովազդի',
    'preview.eyebrow': 'Ինտերակտիվ նախադիտում',
    'preview.h2': 'Կարդա կանոնի քարտը և ստուգիր գիտելիքդ',
    'preview.lead': 'Ընտրիր 7-րդ դասարանի թեմաներից մեկը՝ տեսնելու համար, թե ինչպես են կանոնի քարտերն ու արագ հարցերը օգնում հեշտությամբ յուրացնել քերականությունը։',
    'preview.ruleLabel': 'Կանոնի քարտ',
    'preview.tryAgain': 'Փորձել նորից',
    'curriculum.eyebrow': 'Համակարգված դասընթաց',
    'curriculum.h2': '7 բաժին և 34 դաս՝ «Հայոց լեզու 7» ծրագրով',
    'curriculum.lead': 'Քայլ առ քայլ անցնում է 7-րդ դասարանի ամբողջ նյութը՝ հնչյունաբանությունից ու բառակազմությունից մինչև ձևաբանություն և շարահյուսություն։',
    'u1.title': 'Լեզու և խոսք',
    'u1.body': 'Հաղորդակցում, գրական հայերեն, խոսքի ոճեր և գրագետ արտահայտվելու հմտություններ։',
    'u2.title': 'Հնչյունաբանություն և ուղղագրություն',
    'u2.body': 'Ձայնավորներ, բաղաձայններ, հնչյունափոխություն և ուղղագրական հիմնական կանոններ (է/ե, օ/ո, յ, ր/ռ)։',
    'u3.title': 'Բառագիտություն և բառակազմություն',
    'u3.body': 'Արմատ, նախածանց, վերջածանց՝ պարզ, ածանցավոր, բարդ և բարդածանցավոր բառեր։',
    'u4.title': 'Գոյական և ածական',
    'u4.body': 'Հայերենի 7 հոլովները, հոլովումները, հոդերը և ածականի համեմատության աստիճանները։',
    'u5.title': 'Թվական, դերանուն և բայ',
    'u5.body': 'Դերանունների տեսակները, բայի խոնարհումը, եղանակները, ժամանակները և սեռերը։',
    'u6.title': 'Չթեքվող խոսքի մասեր',
    'u6.body': 'Մակբայ, կապ, շաղկապ, վերաբերական և ձայնարկություն՝ կենդանի նախադասություններում։',
    'u7.title': 'Շարահյուսություն և կետադրություն',
    'u7.body': 'Ենթակա, ստորոգյալ, լրացումներ, նախադասության կառուցվածք և հայերենի կետադրական նշաններ։',
    'features.eyebrow': 'Ստեղծված աշակերտների համար',
    'features.h2': 'Կարճ դասեր, որոնք իսկապես հիշվում են',
    'f1.title': 'Հստակ կանոնի քարտեր',
    'f1.body': 'Ամեն թեմա սկսվում է պարզ ու տեսողական կանոնի քարտով և օրինակներով, որ նախ հասկանաս՝ ինչու է այդպես։',
    'f2.title': 'Ինտերակտիվ թեստեր և խաղեր',
    'f2.body': 'Ամրապնդիր գիտելիքդ բազմազան վարժություններով և խաղերով՝ ամեն պատասխանի համար ստանալով անմիջական բացատրություն։',
    'f3.title': 'Տեսանելի առաջընթաց 34 դասում',
    'f3.body': 'Հետևիր ավարտված դասերին, կրկնիր բարդ կանոնները ցանկացած պահի՝ առաջընթացը պահելով սարքում SwiftData-ով։',
    'f4.title': 'Աշխատում է 100% օֆլայն',
    'f4.body': 'Ամբողջ 7-բաժնանոց ծրագիրը ներառված է հավելվածում․ սովորիր դպրոցում, ճանապարհին կամ արձակուրդում՝ առանց ինտերնետի։',
    'f5.title': 'Երեխաների գաղտնիությունը՝ առաջին տեղում',
    'f5.body': 'Ոչ մի գովազդ, ոչ մի արտաքին SDK, գրանցում չի պահանջվում և անձնական տվյալներ չեն հավաքվում։',
    'f6.title': 'Բնիկ SwiftUI՝ iPhone և iPad-ի համար',
    'f6.body': 'Ստեղծված է iOS 17+-ի համար՝ սահուն անիմացիաներով, Dynamic Type-ով, լուսավոր և մութ ռեժիմներով։',
    'support.eyebrow': 'Աջակցություն և իրավական',
    'support.h2': 'Հարցեր կամ առաջարկներ ունե՞ս',
    'support.body': '«Մայրենի 7» (Joyful Armenian) հավելվածը ստեղծվել է Synthéa-ի կողմից Հայաստանում։ Գրիր մեզ աջակցության, ծրագրային առաջարկների կամ գաղտնիության հարցերի համար։'
  }
};

// Interactive sample lessons from the 7th-grade Armenian grammar curriculum
const TOPICS = [
  {
    id: 'word',
    label: { en: 'Word Formation', hy: 'Բառակազմություն' },
    ruleTitle: {
      en: 'Simple, derived, compound & compound-derived words',
      hy: 'Պարզ, ածանցավոր, բարդ և բարդածանցավոր բառեր'
    },
    ruleBody: {
      en: 'Armenian words are built from roots (արմատ) and affixes (ածանց). Combining two roots forms a compound word; adding a prefix or suffix to a compound forms a compound-derived word.',
      hy: 'Հայերեն բառերը կազմվում են արմատներից և ածանցներից։ Մեկ արմատը կազմում է պարզ բառ, երկու արմատը՝ բարդ բառ, իսկ երկու արմատն ու ածանցը՝ բարդածանցավոր բառ։'
    },
    examples: {
      en: ['լեռ → simple', 'լեռնային → derived', 'լեռնաշղթա → compound', 'բարեկամություն → compound-derived'],
      hy: ['լեռ → պարզ', 'լեռնային → ածանցավոր', 'լեռնաշղթա → բարդ', 'բարեկամություն → բարդածանցավոր']
    },
    questions: [
      {
        q: { en: 'Which word is a compound word (բարդ բառ)?', hy: 'Ո՞ր բառն է բարդ։' },
        options: ['արևածաղիկ', 'գրքույկ', 'ծովային', 'քաղաք'],
        answer: 0,
        explain: {
          en: 'Correct! «արևածաղիկ» combines two roots: արև + ա + ծաղիկ.',
          hy: 'Ճիշտ է․ «արևածաղիկ» բառը կազմված է երկու արմատից՝ արև + ա + ծաղիկ։'
        }
      },
      {
        q: { en: 'How is the word «անտուն» formed?', hy: 'Ո՞րն է «անտուն» բառի կազմությունը։' },
        options: [
          { en: 'prefix + root (ան- + տուն)', hy: 'նախածանց + արմատ (ան- + տուն)' },
          { en: 'root + root', hy: 'արմատ + արմատ' },
          { en: 'root + suffix', hy: 'արմատ + վերջածանց' },
          { en: 'simple word', hy: 'պարզ բառ' }
        ],
        answer: 0,
        explain: {
          en: 'Correct! «ան-» is a negative prefix attached to the root «տուն».',
          hy: 'Ճիշտ է․ «ան-» նախածանցն ավելացել է «տուն» արմատին։'
        }
      },
      {
        q: { en: 'Which word is compound-derived (բարդածանցավոր)?', hy: 'Ո՞ր բառն է բարդածանցավոր։' },
        options: ['բարեկամություն', 'դպրոցական', 'ձյունածածկ', 'աշուն'],
        answer: 0,
        explain: {
          en: 'Correct! բարի + կամ (two roots) + -ություն (suffix).',
          hy: 'Ճիշտ է․ բարի + կամ (երկու արմատ) + -ություն (վերջածանց)։'
        }
      }
    ]
  },
  {
    id: 'cases',
    label: { en: 'Noun Cases', hy: 'Գոյականի հոլովներ' },
    ruleTitle: {
      en: 'The 7 grammatical cases in Armenian',
      hy: 'Հայերենի 7 հոլովները'
    },
    ruleBody: {
      en: 'Each case answers a specific question: Nominative (ո՞վ/ի՞նչ), Genitive (ու՞մ/ինչի՞), Dative (ու՞մ/ինչի՞), Accusative (ու՞մ/ի՞նչ), Ablative (ումի՞ց/ինչի՞ց), Instrumental (ումո՞վ/ինչո՞վ), Locative (ինչու՞մ/որտե՞ղ).',
      hy: 'Յուրաքանչյուր հոլով պատասխանում է իր հարցին՝ Ուղղական (ո՞վ, ի՞նչ), Սեռական և Տրական (ու՞մ, ինչի՞), Հայցական (ու՞մ, ի՞նչ), Բացառական (-ից), Գործիական (-ով), Ներգոյական (-ում)։'
    },
    examples: {
      en: ['գրիչ → Nominative', 'գրչից → Ablative (-ից)', 'գրչով → Instrumental (-ով)', 'դպրոցում → Locative (-ում)'],
      hy: ['գրիչ → ուղղական', 'գրչից → բացառական (-ից)', 'գրչով → գործիական (-ով)', 'դպրոցում → ներգոյական (-ում)']
    },
    questions: [
      {
        q: { en: 'Which case is the word «գրչով» (with a pen)?', hy: 'Ո՞ր հոլովով է դրված «գրչով» բառը։' },
        options: [
          { en: 'Instrumental (Գործիական)', hy: 'Գործիական (ինչո՞վ)' },
          { en: 'Ablative (Բացառական)', hy: 'Բացառական (ինչի՞ց)' },
          { en: 'Dative (Տրական)', hy: 'Տրական (ինչի՞)' },
          { en: 'Locative (Ներգոյական)', hy: 'Ներգոյական (ինչու՞մ)' }
        ],
        answer: 0,
        explain: {
          en: 'Correct! The ending «-ով» marks the Instrumental case (ինչո՞վ — with what?).',
          hy: 'Ճիշտ է․ «-ով» վերջավորությունը ցույց է տալիս գործիական հոլովը (ինչո՞վ)։'
        }
      },
      {
        q: { en: 'Which question does the Ablative case (Բացառական) answer?', hy: 'Ո՞ր հարցին է պատասխանում Բացառական հոլովը։' },
        options: ['ումի՞ց, ինչի՞ց', 'ու՞մ, ինչի՞', 'ինչո՞վ', 'ինչու՞մ'],
        answer: 0,
        explain: {
          en: 'Correct! Ablative expresses origin or separation: ումի՞ց, ինչի՞ց (from whom / from what).',
          hy: 'Ճիշտ է․ բացառական հոլովը պատասխանում է ումի՞ց, ինչի՞ց հարցերին։'
        }
      },
      {
        q: { en: 'Which case is «դպրոցում» (at school)?', hy: 'Ո՞ր հոլովում է «դպրոցում» բառը։' },
        options: [
          { en: 'Locative (Ներգոյական)', hy: 'Ներգոյական (ինչու՞մ / որտե՞ղ)' },
          { en: 'Genitive (Սեռական)', hy: 'Սեռական' },
          { en: 'Nominative (Ուղղական)', hy: 'Ուղղական' },
          { en: 'Instrumental (Գործիական)', hy: 'Գործիական' }
        ],
        answer: 0,
        explain: {
          en: 'Correct! «-ում» marks the Locative case (where / in what).',
          hy: 'Ճիշտ է․ «-ում» վերջավորությունը ցույց է տալիս ներգոյական հոլովը։'
        }
      }
    ]
  },
  {
    id: 'ortho',
    label: { en: 'Orthography', hy: 'Ուղղագրություն' },
    ruleTitle: {
      en: 'Spelling with է/ե and օ/ո in compounds',
      hy: 'Է/Ե և Օ/Ո հնչյունների ուղղագրությունը'
    },
    ruleBody: {
      en: 'In Armenian, «է» and «օ» appear at the start of words — and stay preserved inside compound and derived words whenever the second root begins with «է» or «օ».',
      hy: '«Է» և «օ» տառերը գրվում են բառասկզբում, ինչպես նաև բառամիջում, երբ բարդ կամ ածանցավոր բառի երկրորդ բաղադրիչն սկսվում է «է»-ով կամ «օ»-ով։'
    },
    examples: {
      en: ['ան + էական → անէական', 'այս + օր → այսօր', 'ամեն + օր + յա → ամենօրյա', 'մանր + է → մանրէ'],
      hy: ['ան + էական → անէական', 'այս + օր → այսօր', 'ամեն + օր + յա → ամենօրյա', 'մանր + է → մանրէ']
    },
    questions: [
      {
        q: { en: 'Which spelling is correct?', hy: 'Ո՞ր գրելաձևն է ճիշտ։' },
        options: ['անէական', 'անեական', 'անյական', 'անէյական'],
        answer: 0,
        explain: {
          en: 'Correct! «ան-» + «էական» keeps «է» inside the word.',
          hy: 'Ճիշտ է․ «ան-» + «էական» բառում պահպանվում է «է» տառը։'
        }
      },
      {
        q: { en: 'Which word is spelled with «օ»?', hy: 'Ո՞ր բառում է գրվում «օ»։' },
        options: ['ամենօրյա', 'առավոտ', 'ոսկի', 'հոգի'],
        answer: 0,
        explain: {
          en: 'Correct! «ամեն + օր + յա» keeps «օ» from the root «օր» (day).',
          hy: 'Ճիշտ է․ «ամեն + օր + յա» բառում պահպանվում է «օր» արմատի «օ»-ն։'
        }
      },
      {
        q: { en: 'Which spelling is correct?', hy: 'Ո՞ր գրելաձևն է ճիշտ։' },
        options: ['այսօր', 'այսոր', 'այսվոր', 'այսոռ'],
        answer: 0,
        explain: {
          en: 'Correct! «այս + օր» preserves the «օ» in «օր».',
          hy: 'Ճիշտ է․ «այս + օր» բարդ բառում գրվում է «օ»։'
        }
      }
    ]
  }
];

let lang = 'en';
try { const s = localStorage.getItem(STORAGE_LANG); if (s === 'hy' || s === 'en') lang = s; } catch {}

let topicIndex = 0;
let qIndex = 0;
let score = 0;
let answered = false;

const langBtn = document.getElementById('langToggle');
const topicTabsEl = document.getElementById('topicTabs');
const scoreEl = document.getElementById('previewScore');
const ruleTitleEl = document.getElementById('ruleTitle');
const ruleBodyEl = document.getElementById('ruleBody');
const ruleExamplesEl = document.getElementById('ruleExamples');
const quizStepEl = document.getElementById('quizStep');
const quizResetEl = document.getElementById('quizReset');
const quizQuestionEl = document.getElementById('quizQuestion');
const quizOptionsEl = document.getElementById('quizOptions');
const quizFeedbackEl = document.getElementById('quizFeedback');

function textOf(v) {
  return typeof v === 'string' ? v : v[lang];
}

function renderTabs() {
  if (!topicTabsEl) return;
  topicTabsEl.innerHTML = '';
  TOPICS.forEach((t, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn';
    btn.role = 'tab';
    btn.setAttribute('aria-selected', String(idx === topicIndex));
    btn.textContent = t.label[lang];
    btn.addEventListener('click', () => {
      topicIndex = idx;
      qIndex = 0;
      score = 0;
      answered = false;
      renderPreview();
    });
    topicTabsEl.appendChild(btn);
  });
}

function renderPreview() {
  renderTabs();
  const topic = TOPICS[topicIndex];
  const total = topic.questions.length;

  if (scoreEl) {
    scoreEl.textContent = lang === 'hy' ? `★ ${score} / ${total}` : `★ Score: ${score} / ${total}`;
  }
  if (ruleTitleEl) ruleTitleEl.textContent = topic.ruleTitle[lang];
  if (ruleBodyEl) ruleBodyEl.textContent = topic.ruleBody[lang];
  if (ruleExamplesEl) {
    ruleExamplesEl.innerHTML = '';
    topic.examples[lang].forEach(ex => {
      const li = document.createElement('li');
      li.textContent = ex;
      ruleExamplesEl.appendChild(li);
    });
  }

  const done = qIndex >= total;
  if (quizResetEl) quizResetEl.hidden = !done;

  if (done) {
    if (quizStepEl) quizStepEl.textContent = lang === 'hy' ? 'Ավարտված է' : 'Lesson complete';
    if (quizQuestionEl) {
      quizQuestionEl.textContent = lang === 'hy'
        ? `Հրաշալի է։ Դու պատասխանեցիր ${total}-ից ${score} հարցին։`
        : `Well done! You got ${score} out of ${total} right.`;
    }
    if (quizOptionsEl) quizOptionsEl.innerHTML = '';
    if (quizFeedbackEl) {
      quizFeedbackEl.className = 'quiz-feedback is-correct';
      quizFeedbackEl.textContent = lang === 'hy'
        ? 'Փորձիր մյուս թեմաներից մեկը կամ սեղմիր «Փորձել նորից»։'
        : 'Pick another grammar topic above or press Try again.';
    }
    return;
  }

  const item = topic.questions[qIndex];
  if (quizStepEl) {
    quizStepEl.textContent = lang === 'hy' ? `Հարց ${qIndex + 1} / ${total}` : `Question ${qIndex + 1} of ${total}`;
  }
  if (quizQuestionEl) quizQuestionEl.textContent = item.q[lang];
  if (quizFeedbackEl) {
    quizFeedbackEl.className = 'quiz-feedback';
    quizFeedbackEl.textContent = '';
  }

  if (quizOptionsEl) {
    quizOptionsEl.innerHTML = '';
    item.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.textContent = textOf(opt);
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const buttons = quizOptionsEl.querySelectorAll('.quiz-opt');
        buttons.forEach((b, i) => {
          b.disabled = true;
          if (i === item.answer) b.classList.add('is-correct');
          else if (i === idx) b.classList.add('is-wrong');
        });
        const isCorrect = idx === item.answer;
        if (isCorrect) score += 1;
        if (scoreEl) {
          scoreEl.textContent = lang === 'hy' ? `★ ${score} / ${total}` : `★ Score: ${score} / ${total}`;
        }
        if (quizFeedbackEl) {
          quizFeedbackEl.className = `quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`;
          quizFeedbackEl.textContent = isCorrect
            ? item.explain[lang]
            : (lang === 'hy'
              ? `Ոչինչ․ ճիշտ պատասխանն է՝ «${textOf(item.options[item.answer])}»։`
              : `Not quite — the right answer is «${textOf(item.options[item.answer])}».`);
        }
        setTimeout(() => {
          qIndex += 1;
          answered = false;
          renderPreview();
        }, 1450);
      });
      quizOptionsEl.appendChild(btn);
    });
  }
}

quizResetEl?.addEventListener('click', () => {
  qIndex = 0;
  score = 0;
  answered = false;
  renderPreview();
});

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
