const STORAGE_THEME = 'cockroach.appearance';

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
