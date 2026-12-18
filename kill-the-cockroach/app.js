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

// Playable Apple Watch mini-game (5–7 taps in 10s, 7 celebrations)
const BACKGROUNDS = [
  'radial-gradient(circle at 30% 25%, #23475c, #0f1c26)',
  'radial-gradient(circle at 30% 25%, #3d2c59, #171024)',
  'radial-gradient(circle at 30% 25%, #1d4d3e, #0d211b)',
  'radial-gradient(circle at 30% 25%, #5c3323, #24130d)'
];
const CELEBRATIONS = [
  '🎈 Balloons! Gotcha!',
  '🎊 Confetti! You caught it!',
  '🎆 Fireworks! Super fast!',
  '💖 Heart Burst! Great reflexes!',
  '🌈 Rainbow Wave! You win!',
  '✨ Sparkle! Speedy taps!',
  '🌟 Starburst! Champion!'
];

const screenEl = document.getElementById('watchScreen');
const roachBtn = document.getElementById('roachBtn');
const scoreEl = document.getElementById('watchScore');
const timerEl = document.getElementById('watchTimer');
const statusEl = document.getElementById('watchStatus');
const celebEl = document.getElementById('watchCelebration');
const resetBtn = document.getElementById('watchReset');

let target = 6;
let score = 0;
let timeLeft = 10;
let timerId = null;
let finished = false;

function moveRoach() {
  if (!roachBtn) return;
  const x = 22 + Math.random() * 56;
  const y = 20 + Math.random() * 48;
  roachBtn.style.left = `${x}%`;
  roachBtn.style.top = `${y}%`;
}

function renderHud() {
  if (scoreEl) scoreEl.textContent = `${score} / ${target}`;
  if (timerEl) timerEl.textContent = `${timeLeft}s`;
}

function stopTimer() {
  if (timerId) { clearInterval(timerId); timerId = null; }
}

function startRound() {
  stopTimer();
  target = 5 + Math.floor(Math.random() * 3); // 5 to 7 taps
  score = 0;
  timeLeft = 10;
  finished = false;
  if (screenEl) screenEl.style.background = BACKGROUNDS[Math.floor(Math.random() * BACKGROUNDS.length)];
  if (celebEl) { celebEl.hidden = true; celebEl.textContent = ''; }
  if (roachBtn) { roachBtn.hidden = false; roachBtn.style.left = '50%'; roachBtn.style.top = '44%'; }
  if (statusEl) statusEl.textContent = `Catch it ${target} times in 10 seconds!`;
  renderHud();
}

function finishRound(won) {
  stopTimer();
  finished = true;
  if (roachBtn) roachBtn.hidden = true;
  if (celebEl) {
    celebEl.hidden = false;
    celebEl.textContent = won
      ? CELEBRATIONS[Math.floor(Math.random() * CELEBRATIONS.length)]
      : '⏱️ Time’s up! Try again!';
  }
  if (statusEl) {
    statusEl.textContent = won
      ? `You caught it ${target} times with ${timeLeft}s left!`
      : 'It scurried away — press New round to try again!';
  }
}

roachBtn?.addEventListener('click', () => {
  if (finished) return;
  if (!timerId) {
    timerId = setInterval(() => {
      timeLeft -= 1;
      renderHud();
      if (timeLeft <= 0) finishRound(false);
    }, 1000);
  }
  score += 1;
  renderHud();
  if (score >= target) {
    finishRound(true);
  } else {
    moveRoach();
  }
});

resetBtn?.addEventListener('click', startRound);
startRound();
