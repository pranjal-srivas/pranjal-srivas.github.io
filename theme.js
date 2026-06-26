(function () {
  // Mark that JS is running so scroll-reveal can hide content pre-animation;
  // without this class, content stays visible even if JS fails to load.
  document.documentElement.classList.add('js');

  // Light is the default. A returning visitor's explicit choice always wins;
  // first-time visitors get light regardless of their OS setting.
  var saved = localStorage.getItem('theme');
  var theme = (saved === 'dark' || saved === 'light') ? saved : 'light';
  document.documentElement.dataset.theme = theme;
  setThemeColor(theme);

  // The toggle button doesn't exist yet (this runs in <head>); sync its
  // ARIA pressed state once the DOM is ready so assistive tech is accurate.
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.theme-toggle');
    if (btn) btn.setAttribute('aria-pressed', String(document.documentElement.dataset.theme === 'dark'));
  });
})();

function setThemeColor(theme) {
  // Drive the browser-chrome color from the JS theme (not prefers-color-scheme),
  // since the rendered theme is controlled by data-theme. A no-media tag added
  // last wins over the media-based fallbacks in the page <head>.
  var m = document.getElementById('theme-color-js');
  if (!m) {
    m = document.createElement('meta');
    m.setAttribute('name', 'theme-color');
    m.id = 'theme-color-js';
    document.head.appendChild(m);
  }
  m.setAttribute('content', theme === 'dark' ? '#0a0a0e' : '#f6f4ee');
}

function toggleTheme() {
  var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
  setThemeColor(next);
  var btn = document.querySelector('.theme-toggle');
  if (btn) btn.setAttribute('aria-pressed', String(next === 'dark'));
}
