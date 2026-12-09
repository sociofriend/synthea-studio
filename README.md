# Lilit Avdalyan — Apple Software Developer | Synthéa

Live at **https://syntheastudio.com**

Portfolio site for **Lilit Avdalyan**, an Apple Software Developer (iOS, iPadOS, macOS, watchOS) and founder of independent Apple app studio **Synthéa**. Designed to be calm, scannable, and privacy-first for hiring managers, tech recruiters, and Apple app users.

## What's on the page

| Section | What it shows |
|---|---|
| Sound | The header's wave button plays *Calm Ocean* from Aethéa (ocean waves, a warm pad and wind chimes), synthesised live so it never loops or repeats. |
| Hero | Lilit Avdalyan · Apple Software Developer positioning with a live, code-rendered Synthetic Pearl and direct links to Shipped Apps, LinkedIn, GitHub, and Email. |
| Shipped on the App Store | Live Apple apps (**Aethéa** for Mac/iOS/iPad and **Sanivo Device Monitor** for iOS/Apple Watch) with direct App Store links, screenshots, and subsite links. |
| Upcoming Releases | **Prep&Go** and **My Clean Mac**, clearly marked upcoming with links to `/prep-and-go/` and `/my-clean-mac/`. |
| Engineering Impact | Compact 4-point summary of commercial iOS/cross-platform experience, end-to-end Apple product ownership, multi-platform craft, and team collaboration. |
| Contact & Footer | Direct email (`lilithavdalyan@gmail.com`), LinkedIn, GitHub, and location (`Yerevan, Armenia · Open to Remote`). |

## Engineering

- **No framework and no build step.** The site is semantic HTML, modern CSS and native ES modules, so it can be served as is.
- **MVVM.** View models publish state through a small `Subject`, modelled on Combine's `CurrentValueSubject`. Views subscribe and render. `js/app.js` is the composition root.
- **The pearl is drawn, not photographed.** `js/render/pearl.js` is the same renderer that produces the identity kit. For the hero, the pearl's static layers are cached once, and each frame redraws only the signal. That keeps the hero at 60 fps. It pauses when the hero is off-screen or the tab is hidden, and it stays still when the visitor has asked for reduced motion.
- **Native counterpart.** `native/` holds the SwiftUI version of the pearl: `PearlView` draws it with `Canvas` in a `TimelineView`, and `PearlViewModel` uses Combine to pause it for Reduce Motion or when it leaves the screen. It needs iOS 17 or later. They are kept as reference and are no longer shown on the page.
- **Endless sound.** `js/audio/calm-ocean-processor.js` ports Aethéa's Swift generators (ocean, warm pad, wind chimes) to an `AudioWorklet`, so the sound is generated, not streamed: a few kilobytes, no file to loop, no seam. `calm-ocean-engine.js` rebuilds the app's mix (per-layer reverb, master level, peak limiter). It starts only when the visitor presses the button, fades in and out, shows on the lock screen through Media Session, and on iPhone plays through the silent switch like music.
- **Two appearances.** Obsidian is the default and Soft White follows the device setting. The switch in the header overrides either one, and the choice is remembered. Everything runs on design tokens (`css/tokens.css`).
- **Installable.** A web app manifest and a service worker let visitors install the site and open it offline after their first visit.
- **Accessible.**
  - semantic landmarks and a skip link
  - visible focus states
  - an ARIA tab pattern with arrow-key navigation
  - a native `<dialog>` lightbox
  - alt text on every image
  - colour contrast checked in both appearances
- **Light.** Images are WebP sized for display, and the brand fonts are self-hosted subsets. There are no trackers and no third-party requests.

## Structure

```
index.html                 the page; its copy is static HTML, so it reads without JavaScript
404.html
manifest.webmanifest
sw.js                      offline cache (bump VERSION on each release)
css/
  fonts.css                self-hosted Manrope, Cormorant Garamond, IBM Plex Mono
  tokens.css               colour, type, space and motion tokens, both appearances
  base.css                 reset, typography, layout primitives
  components.css           navigation, buttons, chips, swatches, toast, lightbox
  doc.css                  app document pages (support, privacy, terms)
  sections.css             page sections, in page order
js/
  app.js                   composition root
  core/subject.js          value publisher (Combine-style)
  core/storage.js          best-effort preference storage
  core/tabs.js             ARIA tab behaviour shared by the code viewer and the version list
  model/content.js         data behind the interactive parts: palette, versions, contact
  viewmodels/              ambience (Calm Ocean), appearance, selection (any tab list), toast
  views/                   hero, ambience and appearance toggles, palette, evolution, gallery, pronunciation, contact, toast
  render/pearl.js          the Synthetic Pearl renderer
  audio/                   Calm Ocean: AudioWorklet port of Aethéa's generators, and the mix around it
native/Synthea/            the pearl in SwiftUI: Views, ViewModels, Rendering
js/unlock.js               web access codes shared by the app pages
tools/highlight-swift.py   refreshes the highlighted Swift in index.html from native/
tools/build-docs.py        builds app support, privacy and terms pages from tools/docs-src/*.md
tools/prepgo-free.py       rebuilds prep-and-go/ free content from a DrivePrep checkout
tools/aethea_*.py          read Aethéa's melodies and courses from the app's sources for the web player
aethea/, prep-and-go/, my-clean-mac/  app sites; sanivo/, kill-the-cockroach/: document pages
assets/
  img/                     production assets from the identity kit (WebP)
  icons/                   favicon, touch icon, app icons
  fonts/
```

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

ES modules need to be served over HTTP; they won't load from `file://`.

## Edit

- **Copy:** `index.html`.
- **Swift:** edit the files in `native/`, then run `python3 tools/highlight-swift.py` to refresh the code shown on the page.
- **Palette, versions, contact email:** `js/model/content.js`. Setting `contact.email` turns the main call to action into an email link.
- After a release, bump `VERSION` in `sw.js` so returning visitors get the new files.

## App sites

`aethea/`, `prep-and-go/` and `my-clean-mac/` are the app sites. `sanivo/` and `kill-the-cockroach/` hold support, privacy and terms pages built by `python3 tools/build-docs.py` from `tools/docs-src/*.md` (alongside `my-clean-mac/privacy.html`). `_redirects` maps old paths. The service worker leaves everything under `/<app>/` to the network.

`aethea/` and `my-clean-mac/` follow the visitor's light or dark system look, live, until they pick one with the header button (saved only while it differs from the system). Every page with both looks (home, `aethea/`, `prep-and-go/`, `my-clean-mac/`) declares `color-scheme: light dark` statically, in the HTML or on `:root`, so Safari's Adaptive Dark Mode leaves it alone; keep that declaration static and let `body` carry the chosen look.

The Try section's "Save as MP4" makes a one-minute video of what Play would play, in the browser (`aethea/assets/js/try/export-mp4.js`): the engine renders offline with the app export's 3 s / 6 s fades, the mix is brought to -16 LUFS with true peak at or below -1.5 dBTP (`audio/loudness.js`, BS.1770), and the Listen picture is drawn frame by frame at 1920×1080, 30 fps. WebCodecs encodes H.264 with AAC (Opus where the browser has no AAC encoder) and the vendored `mp4-muxer` (MIT) writes the file. The button is hidden where WebCodecs is missing.

## Prep&Go web content

`prep-and-go/` shows the app's free tier (group 1, first 5 signs per category) from `free.json`. A web access code (shared `js/unlock.js`, checked by the Aethéa giveaway Worker with `app: "prepgo"`) returns the key that decrypts `bank.bin`, the whole bank, and opens every group, all signs, sign search, the exam, reading with answers, building a test from several groups and mistakes review (kept in `localStorage`; a question leaves after two correct answers in a row, as in the app). Only the camera sign scanner stays in the app. After the app's question bank is synced, rebuild both with `PREPGO_CONTENT_KEY=<key> tools/prepgo-free.py <DrivePrep checkout>`, using the same key as the Worker's `PREPGO_CONTENT_KEY` secret. Never commit the key.

## Deploy

Cloudflare Pages builds nothing: it publishes the repository root of `main` (no build command, output directory `/`) at https://syntheastudio.com; `www` redirects to the apex. Push to `main`, and the site updates within a minute or two. Absolute URLs (canonical, Open Graph, `sitemap.xml`) use `https://syntheastudio.com/`.

---

© 2026 Synthéa. All rights reserved. Fonts are used under the SIL Open Font License. Apple, iPhone, iPad, iOS, Swift, SwiftUI and Xcode are trademarks of Apple Inc., registered in the U.S. and other countries.
