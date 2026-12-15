/* theme.js — runs in <head>, before first paint.

   1. Applies the saved theme so there is no flash of the wrong one.
      Light is the default; a visitor's explicit choice always wins.
   2. Adds `html.js`, which lets the stylesheet hide content that app.js
      will fade in on scroll. If app.js never reports ready (blocked,
      failed, very slow), the class is removed again so nothing stays
      hidden. */
(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
  var theme = (saved === 'dark' || saved === 'light') ? saved : 'light';
  root.dataset.theme = theme;
  setThemeColor(theme);

  root.classList.add('js');
  window.setTimeout(function () {
    if (!window.__siteReady) root.classList.remove('js');
  }, 3000);

  // The toggle does not exist yet; sync its pressed state once the DOM is ready.
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.theme-toggle');
    if (btn) btn.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  });
})();

/* The browser-chrome colour follows the rendered theme, not the OS setting. */
function setThemeColor(theme) {
  var m = document.querySelector('meta[name="theme-color"]');
  if (!m) {
    m = document.createElement('meta');
    m.setAttribute('name', 'theme-color');
    document.head.appendChild(m);
  }
  m.setAttribute('content', theme === 'dark' ? '#0c0e13' : '#f7f5ef');
}

function toggleTheme() {
  var root = document.documentElement;
  var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
  setThemeColor(next);
  var btn = document.querySelector('.theme-toggle');
  if (btn) btn.setAttribute('aria-pressed', String(next === 'dark'));
}
