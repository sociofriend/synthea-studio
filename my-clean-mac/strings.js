// Localized strings for My Clean Mac (EN, RU, HY), matching App Store metadata.
export const STRINGS = {
  en: {
    title: 'My Clean Mac — Mac Cleaner, Space & App Map · Synthéa',
    desc: 'Free gigabytes safely in seconds. Explore your Apps & SDKs in an interactive Connections Galaxy, map big folders, track Space, Energy & Screen Time — 100% on your Mac.',
    nav: { features: 'Features', preview: 'Galaxy', pricing: 'Free & Pro', privacy: 'Privacy' },
    hero: {
      badge: 'Coming soon to the Mac App Store',
      h1: 'Reclaim gigabytes, with complete clarity.',
      lead: 'A native macOS cleaner built for everyday Mac users and developers. Every item is clearly labeled, nothing leaves your Mac, and your 30-day Holding Area keeps every clean reversible.',
      storeTop: 'Coming soon on the',
      storeName: 'Mac App Store',
      cta: 'Explore the Galaxy',
      p1: '100% on your Mac',
      p2: 'macOS native',
      p3: 'EN · РУ · ՀԱՅ',
      p4: '30-day undo safety net'
    },
    preview: {
      eyebrow: 'Interactive preview',
      h2: 'Connections Galaxy & Safe Cleanup',
      lead: 'See how installed apps share SDKs, caches, and gigabytes before you delete a single file. Select any star to trace its footprint, or run Quick Tidy to move safe caches to your Holding Area.',
      barTitle: 'My Clean Mac · Connections Galaxy (sample Mac)',
      barHint: 'Click any star',
      safeTag: 'Rebuilds itself',
      cautionTag: 'Your call',
      appTag: 'Installed App',
      depsLabel: 'Connected items',
      holdingLabel: 'In Holding Area (30-day undo)',
      tidyBtn: 'Quick Tidy safe caches',
      restoreBtn: 'Restore all',
      cleanedNote: 'Moved to Holding Area — one click restores everything.'
    },
    safety: {
      safeTitle: 'Green — "Rebuilds itself"',
      safeText: 'Caches, DerivedData, temporary files, and local snapshots that macOS or your tools recreate automatically. Safe to clear in one click.',
      cautionTitle: 'Orange — "Your call"',
      cautionText: 'iOS Simulators, local AI models, large forgotten files, duplicates, and app leftovers. Highlighted clearly so you stay in control.'
    },
    features: {
      eyebrow: 'Built for real Macs & developers',
      h2: 'Everything taking space, finally clear',
      lead: 'From everyday clutter to heavy developer toolchains and local AI models — inspected locally in seconds.',
      c1k: 'Overview & Menu Bar',
      c1h: 'One-click Quick Tidy',
      c1p: 'Instant disk health score, storage breakdown at a glance, and a live menu bar monitor for RAM and CPU without opening the main window.',
      c2k: 'Deep Cleanup',
      c2h: 'Everyday & developer caches',
      c2p: 'Detects Xcode DerivedData, iOS Simulators & Runtimes, Android SDK/NDK, Gradle, npm, Homebrew, Docker, Python/uv, and local AI models (Ollama, LM Studio, Hugging Face).',
      c3k: 'Connections Galaxy',
      c3h: 'See shared storage impact',
      c3p: 'An interactive starfield mapping your installed apps to shared SDKs, build engines, and containers — inspect blast-radius dependencies before deleting.',
      c4k: 'Visual Space Map',
      c4h: 'Color-coded folder treemap',
      c4p: 'Drill down into any folder in a single click and spot gigabyte-heavy directories immediately without hunting through Finder.',
      c5k: 'Duplicates & Uninstaller',
      c5h: 'Clean removals, zero leftovers',
      c5p: 'Find exact duplicate files and visually similar photos, cleanly uninstall apps with hidden support files, and review background Login Items.',
      c6k: 'Holding Area & Stats',
      c6h: '30-day undo & live trends',
      c6p: 'Cleaned files wait safely in your Holding Area for one-click restore, alongside free-space forecasts, RAM/CPU monitoring, and Space, Energy & Screen Time stats.'
    },
    pricing: {
      eyebrow: 'Transparent Free & Pro',
      h2: 'Start free. Upgrade only if you need deep Pro tools.',
      lead: 'No account required. Purchases are handled exclusively through Apple StoreKit 2 on the Mac App Store.',
      freeTitle: 'Free',
      freePrice: 'Free forever',
      freeSub: 'Scan your entire Mac and clean all safe rebuildable caches without paying.',
      freeList: [
        'Full disk scan & Overview health score',
        'Clean all green "Rebuilds itself" caches & Quick Tidy',
        'Interactive Connections Galaxy & Visual Space Map',
        'Live RAM & CPU Memory Monitor + Duplicates scanner',
        'Holding Area (3-day undo) & 30-day Cleanup History'
      ],
      proTitle: 'My Clean Mac Pro',
      proPrice: '$5.90/mo · $39/yr (7-day free trial) · $79 lifetime',
      proSub: 'Unlock deep developer & large-file cleaners and full-year insights.',
      proList: [
        'All orange "Your call" deep cleaners (Simulators, AI models, large files)',
        'One-click duplicate & similar photo removal',
        'Complete App Uninstaller with hidden leftovers',
        '30-day Holding Area safety net & weekly Tidy Up',
        'Full-year Cleanup History & Space / Energy / Screen Time stats'
      ]
    },
    privacy: {
      h2: '100% Private. 100% On Your Mac.',
      p: 'My Clean Mac collects no personal data, includes zero analytics or ad SDKs, requires no account, and never sends file lists or telemetry off your Mac.',
      cta: 'Read Privacy Policy'
    },
    footer: {
      rights: '© 2026 My Clean Mac · Synthéa',
      home: 'Synthéa',
      privacy: 'Privacy Policy',
      contact: 'Contact'
    },
    nodes: {
      xcode: { name: 'Xcode', desc: 'Apple IDE connected to build caches and iOS Simulator runtimes.' },
      android: { name: 'Android Studio', desc: 'IDE sharing Gradle dependency caches and Android SDK packages.' },
      docker: { name: 'Docker Desktop', desc: 'Container engine storing layered images and build cache volumes.' },
      ollama: { name: 'Ollama & LM Studio', desc: 'Local LLM runners sharing multi-gigabyte model weights on disk.' },
      safari: { name: 'Browsers & Mail', desc: 'Everyday web caches, temporary previews, and download leftovers.' },
      derived: { name: 'Xcode DerivedData', desc: 'Rebuilds automatically next time you compile. Safe for one-click Quick Tidy.' },
      simulators: { name: 'iOS Simulators & Runtimes', desc: 'Older simulator runtimes you may no longer test against. Review before removing.' },
      gradle: { name: 'Gradle & npm Caches', desc: 'Downloaded package caches that re-fetch automatically when needed.' },
      containers: { name: 'Docker Build Layers', desc: 'Dangling image layers and stopped build caches safely reclaimable.' },
      aimodels: { name: 'Local AI Models', desc: 'Multi-GB GGUF and Hugging Face weights. Keep active models, archive old ones.' },
      webcache: { name: 'Browser & App Caches', desc: 'Temporary web and thumbnail caches that macOS rebuilds seamlessly.' }
    }
  },
  ru: {
    title: 'My Clean Mac — очистка Mac, карта диска и ПО · Synthéa',
    desc: 'Освободите гигабайты за секунды. Интерактивная карта связей приложений и SDK, визуальная карта диска, дубликаты, память и статистика — 100% локально на вашем Mac.',
    nav: { features: 'Возможности', preview: 'Галактика', pricing: 'Free и Pro', privacy: 'Приватность' },
    hero: {
      badge: 'Скоро в Mac App Store',
      h1: 'Освободите гигабайты — прозрачно и безопасно.',
      lead: 'Нативное приложение для macOS для повседневных пользователей и разработчиков. Каждый элемент понятно помечен, данные не покидают ваш Mac, а Зона ожидания на 30 дней позволяет вернуть любой файл.',
      storeTop: 'Скоро в',
      storeName: 'Mac App Store',
      cta: 'Открыть Карту связей',
      p1: '100% на вашем Mac',
      p2: 'Нативный macOS',
      p3: 'EN · РУ · ՀԱՅ',
      p4: 'Страховка на 30 дней'
    },
    preview: {
      eyebrow: 'Интерактивный предпросмотр',
      h2: 'Карта связей и безопасная очистка',
      lead: 'Посмотрите, какие общие SDK, кэши и гигабайты используют ваши приложения, прежде чем что-либо удалять. Нажмите на любую звезду или запустите Быструю очистку.',
      barTitle: 'My Clean Mac · Карта связей (пример Mac)',
      barHint: 'Нажмите на звезду',
      safeTag: 'Восстановится само',
      cautionTag: 'На ваше усмотрение',
      appTag: 'Приложение',
      depsLabel: 'Связанные объекты',
      holdingLabel: 'В Зоне ожидания (возврат 30 дней)',
      tidyBtn: 'Быстрая очистка кэшей',
      restoreBtn: 'Восстановить всё',
      cleanedNote: 'Перемещено в Зону ожидания — всё можно вернуть в один клик.'
    },
    safety: {
      safeTitle: 'Зелёный — «Восстановится само»',
      safeText: 'Кэши, DerivedData, временные файлы и локальные снимки, которые macOS и инструменты пересоздают сами. Безопасно очищать в один клик.',
      cautionTitle: 'Оранжевый — «На ваше усмотрение»',
      cautionText: 'Симуляторы iOS, локальные AI-модели, крупные файлы, дубликаты и остатки программ. Выделены отдельно для вашего подтверждения.'
    },
    features: {
      eyebrow: 'Для обычных Mac и разработчиков',
      h2: 'Всё, что занимает диск — как на ладони',
      lead: 'От повседневного кэша до тяжёлых инструментов разработки и локальных AI-моделей — мгновенный локальный анализ.',
      c1k: 'Обзор и строка меню',
      c1h: 'Быстрая очистка в один клик',
      c1p: 'Оценка состояния диска, наглядное распределение места и компактный монитор ОЗУ и ЦП в строке меню.',
      c2k: 'Глубокая очистка',
      c2h: 'Кэши и инструменты разработки',
      c2p: 'Находит Xcode DerivedData, симуляторы iOS, Android SDK/NDK, Gradle, npm, Homebrew, Docker, Python/uv и локальные AI-модели (Ollama, LM Studio, Hugging Face).',
      c3k: 'Карта связей',
      c3h: 'Общее хранилище приложений',
      c3p: 'Интерактивная звёздная карта, показывающая общие SDK, движки сборок и контейнеры — проверяйте зависимости до удаления.',
      c4k: 'Визуальная карта диска',
      c4h: 'Цветная карта тяжёлых папок',
      c4p: 'Переходите в любую папку одним кликом и сразу находите, куда ушли гигабайты.',
      c5k: 'Дубликаты и удаление ПО',
      c5h: 'Чистое удаление без остатков',
      c5p: 'Поиск точных копий и похожих фото, полное удаление приложений со служебными файлами и контроль автозагрузки.',
      c6k: 'Зона ожидания и статистика',
      c6h: '30 дней на отмену и тренды',
      c6p: 'Удалённые файлы ждут в Зоне ожидания с возвратом в один клик, плюс прогноз заполнения диска и статистика диска, энергии и экранного времени.'
    },
    pricing: {
      eyebrow: 'Прозрачные Free и Pro',
      h2: 'Начните бесплатно. Pro — для глубокой очистки.',
      lead: 'Без аккаунта. Покупки обрабатываются исключительно через Apple StoreKit 2 в Mac App Store.',
      freeTitle: 'Бесплатно',
      freePrice: 'Бесплатно навсегда',
      freeSub: 'Полное сканирование Mac и очистка всех безопасных кэшей без оплаты.',
      freeList: [
        'Полное сканирование диска и оценка состояния',
        'Очистка всех зелёных кэшей «Восстановится само» и Быстрая очистка',
        'Интерактивная Карта связей и Визуальная карта диска',
        'Монитор ОЗУ и ЦП в реальном времени и поиск дубликатов',
        'Зона ожидания (3 дня) и история очисток за 30 дней'
      ],
      proTitle: 'My Clean Mac Pro',
      proPrice: '$5.90/мес · $39/год (7 дней бесплатно) · $79 навсегда',
      proSub: 'Все глубокие очистители для разработчиков, удаление дубликатов и статистика за год.',
      proList: [
        'Все оранжевые очистители «На ваше усмотрение» (симуляторы, AI-модели, крупные файлы)',
        'Удаление дубликатов и похожих фото в один клик',
        'Полное удаление приложений со скрытыми остатками',
        'Зона ожидания на 30 дней и еженедельная автоочистка',
        'История очисток за год и статистика диска, энергии и экранного времени'
      ]
    },
    privacy: {
      h2: '100% приватность. 100% на вашем Mac.',
      p: 'My Clean Mac не собирает персональные данные, не содержит трекеров и рекламы, не требует аккаунта и ничего не отправляет в облако.',
      cta: 'Политика конфиденциальности'
    },
    footer: {
      rights: '© 2026 My Clean Mac · Synthéa',
      home: 'Synthéa',
      privacy: 'Конфиденциальность',
      contact: 'Контакт'
    },
    nodes: {
      xcode: { name: 'Xcode', desc: 'Среда разработки Apple, связанная с кэшами сборок и симуляторами iOS.' },
      android: { name: 'Android Studio', desc: 'IDE, использующая общие кэши Gradle и пакеты Android SDK.' },
      docker: { name: 'Docker Desktop', desc: 'Контейнеры, слои образов и кэш сборок на диске.' },
      ollama: { name: 'Ollama и LM Studio', desc: 'Локальные LLM-движки с многогигабайтными весами моделей.' },
      safari: { name: 'Браузеры и Почта', desc: 'Повседневные веб-кэши, миниатюры и временные загрузки.' },
      derived: { name: 'Xcode DerivedData', desc: 'Пересоздаётся автоматически при следующей сборке. Безопасно для Быстрой очистки.' },
      simulators: { name: 'Симуляторы и рантаймы iOS', desc: 'Устаревшие рантаймы, которые вы уже не тестируете. Проверьте перед удалением.' },
      gradle: { name: 'Кэши Gradle и npm', desc: 'Кэш загруженных пакетов — при необходимости скачается повторно.' },
      containers: { name: 'Слои сборок Docker', desc: 'Неиспользуемые слои образов и остановленные кэши сборок.' },
      aimodels: { name: 'Локальные AI-модели', desc: 'Веса GGUF и Hugging Face. Оставьте нужные модели, старые уберите.' },
      webcache: { name: 'Кэши браузеров и ПО', desc: 'Временные кэши, которые macOS восстанавливает автоматически.' }
    }
  },
  hy: {
    title: 'My Clean Mac — Mac-ի մաքրում և սկավառակի քարտ · Synthéa',
    desc: 'Ազատեք գիգաբայթեր վայրկյանների ընթացքում։ Հավելվածների և SDK-ների ինտերակտիվ քարտեզ, սկավառակի քարտ, կրկնօրինակներ, հիշողություն և վիճակագրություն՝ 100% գաղտնի։',
    nav: { features: 'Հնարավորություններ', preview: 'Գալակտիկա', pricing: 'Free և Pro', privacy: 'Գաղտնիություն' },
    hero: {
      badge: 'Շուտով Mac App Store-ում',
      h1: 'Ազատեք գիգաբայթեր՝ լիովին թափանցիկ։',
      lead: 'Բնիկ macOS հավելված՝ առօրյա օգտատերերի և ծրագրավորողների համար։ Ամեն տարր հստակ նշված է, ոչինչ չի լքում ձեր Mac-ը, իսկ 30-օրյա սպասման գոտին թույլ է տալիս վերականգնել ցանկացած ֆայլ։',
      storeTop: 'Շուտով',
      storeName: 'Mac App Store-ում',
      cta: 'Տեսնել Կապերի գալակտիկան',
      p1: '100% ձեր Mac-ի վրա',
      p2: 'Բնիկ macOS',
      p3: 'EN · РУ · ՀԱՅ',
      p4: '30-օրյա վերականգնում'
    },
    preview: {
      eyebrow: 'Ինտերակտիվ նախադիտում',
      h2: 'Կապերի գալակտիկա և անվտանգ մաքրում',
      lead: 'Տեսեք, թե ձեր հավելվածները որ ընդհանուր SDK-ներն ու գիգաբայթերն են կիսում՝ նախքան որևէ ֆայլ ջնջելը։ Սեղմեք ցանկացած աստղի վրա կամ փորձեք Quick Tidy-ն։',
      barTitle: 'My Clean Mac · Կապերի գալակտիկա (օրինակ)',
      barHint: 'Սեղմեք աստղի վրա',
      safeTag: 'Ինքնուրույն վերականգնվում է',
      cautionTag: 'Ձեր ընտրությամբ',
      appTag: 'Հավելված',
      depsLabel: 'Կապված տարրեր',
      holdingLabel: 'Սպասման գոտում (30 օր)',
      tidyBtn: 'Quick Tidy անվտանգ քեշեր',
      restoreBtn: 'Վերականգնել բոլորը',
      cleanedNote: 'Տեղափոխված է Սպասման գոտի — մեկ սեղմումով ամեն ինչ վերականգնվում է։'
    },
    safety: {
      safeTitle: 'Կանաչ — «Ինքնուրույն վերականգնվում է»',
      safeText: 'Քեշեր, DerivedData, ժամանակավոր ֆայլեր և տեղական պատկերներ, որոնք macOS-ը կամ գործիքներն ինքնուրույն վերականգնում են։ Անվտանգ է մաքրել մեկ սեղմումով։',
      cautionTitle: 'Նարնջագույն — «Ձեր ընտրությամբ»',
      cautionText: 'iOS սիմուլյատորներ, տեղական AI մոդելներ, մեծ ֆայլեր, կրկնօրինակներ և մնացորդներ։ Առանձնացված են՝ ձեր վերահսկողության համար։'
    },
    features: {
      eyebrow: 'Իրական Mac-երի և ծրագրավորողների համար',
      h2: 'Ամեն ինչ, ինչ զբաղեցնում է սկավառակը՝ մեկ հայացքով',
      lead: 'Առօրյա քեշերից մինչև ծրագրավորման գործիքներ և տեղական AI մոդելներ՝ վայրկյանների ընթացքում։',
      c1k: 'Ամփոփագիր և մենյու',
      c1h: 'Արագ մաքրում մեկ սեղմումով',
      c1p: 'Սկավառակի վիճակի գնահատական, զբաղեցված տեղի պատկեր և մենյուի կենդանի վահանակ՝ RAM-ի ու CPU-ի համար։',
      c2k: 'Խորը մաքրում',
      c2h: 'Առօրյա և ծրագրավորման քեշեր',
      c2p: 'Հայտնաբերում է Xcode DerivedData, iOS Simulators, Android SDK/NDK, Gradle, npm, Homebrew, Docker, Python/uv և տեղական AI մոդելներ (Ollama, LM Studio, Hugging Face)։',
      c3k: 'Կապերի գալակտիկա',
      c3h: 'Ընդհանուր պահեստի քարտեզ',
      c3p: 'Ինտերակտիվ աստղային քարտեզ, որը ցույց է տալիս հավելվածների և ընդհանուր SDK-ների կախվածությունները՝ նախքան ջնջելը։',
      c4k: 'Սկավառակի քարտեզ',
      c4h: 'Գունավոր պանակների քարտեզ',
      c4p: 'Մեկ սեղմումով մտեք ցանկացած պանակ և անմիջապես գտեք ամենածանր թղթապանակները։',
      c5k: 'Կրկնօրինակներ և հեռացում',
      c5h: 'Մաքուր հեռացում՝ առանց հետքերի',
      c5p: 'Գտեք կրկնօրինակ ֆայլեր ու նման լուսանկարներ, ամբողջությամբ հեռացրեք հավելվածները և վերահսկեք Login Items-ը։',
      c6k: 'Սպասման գոտի և վիճակագրություն',
      c6h: '30-օրյա ապահովագրություն',
      c6p: 'Մաքրված ֆայլերը պահվում են Սպասման գոտում՝ մեկ սեղմումով վերականգնման համար, ինչպես նաև սկավառակի, էներգիայի և էկրանի ժամանակի վիճակագրություն։'
    },
    pricing: {
      eyebrow: 'Թափանցիկ Free և Pro',
      h2: 'Սկսեք անվճար։ Անցեք Pro-ի միայն անհրաժեշտության դեպքում։',
      lead: 'Հաշիվ չի պահանջվում։ Բոլոր գնումները կատարվում են Apple StoreKit 2-ով՝ Mac App Store-ի միջոցով։',
      freeTitle: 'Անվճար',
      freePrice: 'Անվճար ընդմիշտ',
      freeSub: 'Սկանավորեք ամբողջ Mac-ը և անվճար մաքրեք բոլոր անվտանգ քեշերը։',
      freeList: [
        'Սկավառակի ամբողջական սկանավորում և վիճակի գնահատական',
        'Բոլոր կանաչ «Ինքնուրույն վերականգնվում է» քեշերի մաքրում և Quick Tidy',
        'Ինտերակտիվ Կապերի գալակտիկա և Սկավառակի քարտեզ',
        'Կենդանի RAM/CPU մոնիթոր և կրկնօրինակների սկաներ',
        'Սպասման գոտի (3 օր) և 30-օրյա մաքրման պատմություն'
      ],
      proTitle: 'My Clean Mac Pro',
      proPrice: '$5.90/ամիս · $39/տարի (7 օր անվճար) · $79 ընդմիշտ',
      proSub: 'Բացեք ծրագրավորողների խորը գործիքները, կրկնօրինակների հեռացումը և տարեկան պատմությունը։',
      proList: [
        'Բոլոր նարնջագույն «Ձեր ընտրությամբ» խորը մաքրիչները (սիմուլյատորներ, AI մոդելներ, մեծ ֆայլեր)',
        'Կրկնօրինակների և նման լուսանկարների հեռացում մեկ սեղմումով',
        'Հավելվածների ամբողջական հեռացում՝ բոլոր մնացորդներով',
        '30-օրյա Սպասման գոտի և շաբաթական ավտոմատ մաքրում',
        'Տարեկան պատմություն և սկավառակի, էներգիայի ու էկրանի ժամանակի վիճակագրություն'
      ]
    },
    privacy: {
      h2: '100% գաղտնի։ 100% ձեր Mac-ի վրա։',
      p: 'My Clean Mac-ը ոչ մի անձնական տվյալ չի հավաքում, չունի գովազդ կամ հետևորդներ, հաշիվ չի պահանջում և ոչինչ չի ուղարկում ձեր Mac-ից դուրս։',
      cta: 'Կարդալ գաղտնիության քաղաքականությունը'
    },
    footer: {
      rights: '© 2026 My Clean Mac · Synthéa',
      home: 'Synthéa',
      privacy: 'Գաղտնիություն',
      contact: 'Կապ'
    },
    nodes: {
      xcode: { name: 'Xcode', desc: 'Apple-ի ծրագրավորման միջավայր՝ կապված build քեշերի և iOS սիմուլյատորների հետ։' },
      android: { name: 'Android Studio', desc: 'IDE, որն օգտագործում է ընդհանուր Gradle քեշեր և Android SDK փաթեթներ։' },
      docker: { name: 'Docker Desktop', desc: 'Կոնտեյներների շարժիչ՝ պատկերների շերտերով և build քեշով։' },
      ollama: { name: 'Ollama և LM Studio', desc: 'Տեղական AI մոդելների գործարկիչներ՝ բազմագիգաբայթ կշիռներով։' },
      safari: { name: 'Բրաուզերներ և Փոստ', desc: 'Առօրյա վեբ քեշեր, նախադիտումներ և ժամանակավոր ֆայլեր։' },
      derived: { name: 'Xcode DerivedData', desc: 'Ինքնուրույն վերականգնվում է հաջորդ build-ի ժամանակ։ Անվտանգ է Quick Tidy-ի համար։' },
      simulators: { name: 'iOS Simulators և Runtimes', desc: 'Հին սիմուլյատորներ, որոնք այլևս չեք օգտագործում։ Ստուգեք նախքան հեռացնելը։' },
      gradle: { name: 'Gradle և npm քեշեր', desc: 'Ներբեռնված փաթեթների քեշ, որը կրկին կներբեռնվի անհրաժեշտության դեպքում։' },
      containers: { name: 'Docker Build շերտեր', desc: 'Չօգտագործվող պատկերների շերտեր և build քեշ՝ անվտանգ ազատելու համար։' },
      aimodels: { name: 'Տեղական AI մոդելներ', desc: 'Բազմագիգաբայթ GGUF և Hugging Face ֆայլեր։ Պահեք ակտիվները, մաքրեք հները։' },
      webcache: { name: 'Բրաուզերի և հավելվածների քեշ', desc: 'Ժամանակավոր քեշեր, որոնք macOS-ը վերականգնում է ավտոմատ։' }
    }
  }
};
