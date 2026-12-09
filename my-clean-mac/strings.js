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
      freeSub: 'Scan your entire Mac and clean all safe rebuildable caches without paying.',
      freeList: [
        'Full disk scan & Overview health score',
        'Clean all green "Rebuilds itself" caches & Quick Tidy',
        'Interactive Connections Galaxy & Visual Space Map',
        'Live RAM & CPU Memory Monitor + Duplicates scanner',
        'Holding Area (3-day undo) & 30-day Cleanup History'
      ],
      proTitle: 'My Clean Mac Pro',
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
  }
};
