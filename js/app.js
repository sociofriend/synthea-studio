// Composition root: builds the view models and binds them to their views.
import { AppearanceViewModel } from './viewmodels/appearance-view-model.js';
import { AmbienceViewModel } from './viewmodels/ambience-view-model.js';
import { CalmOceanEngine } from './audio/calm-ocean-engine.js';
import { HeroView } from './views/hero-view.js';
import { AppearanceToggleView } from './views/appearance-toggle-view.js';
import { AmbienceToggleView } from './views/ambience-toggle-view.js';
import { GalleryView } from './views/gallery-view.js';

const $ = id => document.getElementById(id);

const appearance = new AppearanceViewModel();

new AppearanceToggleView({ button: $('appearanceToggle'), label: $('appearanceLabel'), appearance });
if (CalmOceanEngine.isSupported) {
  new AmbienceToggleView({ button: $('ambienceToggle'), label: $('ambienceLabel'), ambience: new AmbienceViewModel(new CalmOceanEngine()) });
}
new HeroView({ ground: $('heroGround'), stage: $('heroStage'), appearance });

const lightbox = $('lightbox');
if ($('aetheaShots') && lightbox) new GalleryView({ root: $('aetheaShots'), dialog: lightbox });
if ($('sanivoShots') && lightbox) new GalleryView({ root: $('sanivoShots'), dialog: lightbox });
if ($('prepgoShots') && lightbox) new GalleryView({ root: $('prepgoShots'), dialog: lightbox });
if ($('mycleanmacShots') && lightbox) new GalleryView({ root: $('mycleanmacShots'), dialog: lightbox });
if ($('dasacucakShots') && lightbox) new GalleryView({ root: $('dasacucakShots'), dialog: lightbox });
if ($('joyfulShots') && lightbox) new GalleryView({ root: $('joyfulShots'), dialog: lightbox });

// Installable and available offline once visited (Cloudflare Pages serves over HTTPS).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
